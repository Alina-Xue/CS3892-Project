// On-device laundry care-symbol recognition (no API).
// 1. Binarize the label photo (adaptive threshold)
// 2. Find symbol-sized connected components
// 3. Classify each crop with a small CNN (weights in /public/care-symbols/model.bin)
// 4. Turn the recognized symbols into plain-English care instructions
//
// The pipeline below must stay identical to the Python training pipeline
// (binarize / candidates / crop), otherwise the model sees different inputs.

import type { GarmentAnalysis } from './garmentScan'

export const BASES = ['none', 'wash', 'handwash', 'bleach', 'dry', 'iron', 'dryclean'] as const
export const DETAILS = ['none', 'tumble', 'tumble_noheat', 'line', 'drip', 'flat', 'hang', 'nonchlorine',
  'P', 'F', 'W', 'n30', 'n40', 'n50', 'n60', 'n95', 'nosteam'] as const

export type Box = [number, number, number, number] // x0, y0, x1 (exclusive), y1 (exclusive)

export type CareSymbolDetection = {
  box: Box
  base: typeof BASES[number]
  crossed: boolean
  dots: number
  bars: number
  detail: typeof DETAILS[number]
  confidence: number
  /** Wash tub with a number we could not read confidently: no temperature is claimed. */
  temperatureUncertain?: boolean
}

const CROP = 48
const SUB = 4
const DIGIT_H = 24
const DIGIT_W = 48
export const TUB_NUMBERS = ['none', 'n30', 'n40', 'n50', 'n60', 'n95'] as const
const THRESH_C = 15

// ---------- Image pipeline ----------

export function toGray(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number) {
  const gray = new Uint8Array(width * height)
  for (let i = 0, j = 0; j < gray.length; i += 4, j++) {
    gray[j] = Math.round(0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2])
  }
  return gray
}

export function binarize(gray: Uint8Array, W: number, H: number) {
  let total = 0
  for (let i = 0; i < gray.length; i++) total += gray[i]
  const invert = total / gray.length < 110
  const g = new Float64Array(gray.length)
  for (let i = 0; i < gray.length; i++) g[i] = invert ? 255 - gray[i] : gray[i]

  const win = Math.max(15, Math.round(Math.min(H, W) / 6))
  const half = Math.floor(win / 2)
  const IW = W + 1
  const ii = new Float64Array((H + 1) * (W + 1))
  // Column-then-row cumulative sums, same order as numpy cumsum(0).cumsum(1)
  const col = new Float64Array(W)
  for (let y = 0; y < H; y++) {
    let row = 0
    for (let x = 0; x < W; x++) {
      col[x] += g[y * W + x]
      row += col[x]
      ii[(y + 1) * IW + x + 1] = row
    }
  }
  const ink = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - half), y1 = Math.min(H, y + half + 1)
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - half), x1 = Math.min(W, x + half + 1)
      const s = ii[y1 * IW + x1] - ii[y0 * IW + x1] - ii[y1 * IW + x0] + ii[y0 * IW + x0]
      const mean = s / ((y1 - y0) * (x1 - x0))
      ink[y * W + x] = g[y * W + x] < mean - THRESH_C ? 1 : 0
    }
  }
  return ink
}

export function candidates(ink: Uint8Array, W: number, H: number): Box[] {
  // 8-connected component labeling with union-find
  const parent = new Int32Array(W * H).fill(-1)
  const find = (a: number) => {
    while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a] }
    return a
  }
  const union = (a: number, b: number) => {
    const ra = find(a), rb = find(b)
    if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb)
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (!ink[i]) continue
      parent[i] = i
      if (x > 0 && ink[i - 1]) union(i, i - 1)
      if (y > 0) {
        if (ink[i - W]) union(i, i - W)
        if (x > 0 && ink[i - W - 1]) union(i, i - W - 1)
        if (x < W - 1 && ink[i - W + 1]) union(i, i - W + 1)
      }
    }
  }
  const stats = new Map<number, number[]>() // root -> [x0, y0, x1, y1, count]
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (!ink[i]) continue
      const r = find(i)
      const s = stats.get(r)
      if (!s) stats.set(r, [x, y, x + 1, y + 1, 1])
      else {
        if (x < s[0]) s[0] = x
        if (y < s[1]) s[1] = y
        if (x + 1 > s[2]) s[2] = x + 1
        if (y + 1 > s[3]) s[3] = y + 1
        s[4]++
      }
    }
  }
  const out: Box[] = []
  for (const [x0, y0, x1, y1, count] of stats.values()) {
    const bw = x1 - x0, bh = y1 - y0
    if (Math.max(bw, bh) < 14 || Math.min(bw, bh) < 8) continue
    if (bw >= 0.7 * W && bh >= 0.7 * H) continue // photo background / label edge, not a symbol
    const ar = bw / bh
    if (ar < 0.45 || ar > 2.4) continue
    if (count / (bw * bh) > 0.75) continue
    out.push([x0, y0, x1, y1])
  }
  const area = (b: Box) => (b[2] - b[0]) * (b[3] - b[1])
  const keep = out.filter(a => !out.some(b => b !== a &&
    b[0] <= a[0] + 1 && b[1] <= a[1] + 1 && b[2] >= a[2] - 1 && b[3] >= a[3] - 1 && area(b) > area(a)))
  keep.sort((a, b) => area(b) - area(a))
  return keep.slice(0, 60)
}

export function crop(ink: Uint8Array, W: number, H: number, box: Box) {
  const [x0, y0, x1, y1] = box
  const s = Math.max(x1 - x0, y1 - y0)
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2 + 0.15 * s
  const side = 1.5 * s
  const left = cx - side / 2
  const top = cy - side / 2
  const step = side / CROP
  const pos = new Float64Array(CROP * SUB)
  for (let o = 0; o < CROP; o++) for (let k = 0; k < SUB; k++) pos[o * SUB + k] = o + (k + 0.5) / SUB
  const out = new Float32Array(CROP * CROP)
  for (let oy = 0; oy < CROP; oy++) {
    for (let ox = 0; ox < CROP; ox++) {
      let acc = 0
      for (let sy = 0; sy < SUB; sy++) {
        const py = Math.floor(top + pos[oy * SUB + sy] * step)
        if (py < 0 || py >= H) continue
        for (let sx = 0; sx < SUB; sx++) {
          const px = Math.floor(left + pos[ox * SUB + sx] * step)
          if (px < 0 || px >= W) continue
          acc += ink[py * W + px]
        }
      }
      out[oy * CROP + ox] = acc / (SUB * SUB)
    }
  }
  return out
}

/** Inside of a wash tub (below the wavy rim), sampled larger so the temperature digits stay readable. */
export function cropInner(ink: Uint8Array, W: number, H: number, box: Box) {
  const [x0, y0, x1, y1] = box
  const w = x1 - x0, h = y1 - y0
  const left = x0 + 0.12 * w, right = x1 - 0.12 * w
  const top = y0 + 0.36 * h, bottom = y1 - 0.02 * h
  const sy = (bottom - top) / DIGIT_H
  const sx = (right - left) / DIGIT_W
  const out = new Float32Array(DIGIT_H * DIGIT_W)
  for (let oy = 0; oy < DIGIT_H; oy++) {
    for (let ox = 0; ox < DIGIT_W; ox++) {
      let acc = 0
      for (let ky = 0; ky < SUB; ky++) {
        const py = Math.floor(top + (oy + (ky + 0.5) / SUB) * sy)
        if (py < 0 || py >= H) continue
        for (let kx = 0; kx < SUB; kx++) {
          const px = Math.floor(left + (ox + (kx + 0.5) / SUB) * sx)
          if (px < 0 || px >= W) continue
          acc += ink[py * W + px]
        }
      }
      out[oy * DIGIT_W + ox] = acc / (SUB * SUB)
    }
  }
  return out
}

// ---------- Tiny CNN (weights trained offline in PyTorch) ----------

const HEAD_SIZES = [7, 2, 7, 3, 17]
type Conv = { w: Float32Array; b: Float32Array; cin: number; cout: number }
type Dense = { w: Float32Array; b: Float32Array; n: number; inputs: number }

export type SymbolModel = { convs: Conv[]; fc: Dense; heads: Dense[] }
export type DigitModel = { convs: Conv[]; fc: Dense; out: Dense }

function reader(buffer: ArrayBuffer) {
  const all = new Float32Array(buffer)
  let p = 0
  const take = (n: number) => { const v = all.subarray(p, p + n); p += n; return v }
  const conv = (cin: number, cout: number): Conv => ({ cin, cout, w: take(cout * cin * 9), b: take(cout) })
  const dense = (inputs: number, n: number): Dense => ({ inputs, n, w: take(n * inputs), b: take(n) })
  const done = (name: string) => { if (p !== all.length) throw new Error(`${name} has an unexpected size (${all.length} vs ${p}).`) }
  return { conv, dense, done }
}

export function parseModel(buffer: ArrayBuffer): SymbolModel {
  const r = reader(buffer)
  const convs = [r.conv(1, 16), r.conv(16, 32), r.conv(32, 64), r.conv(64, 64)]
  const fc = r.dense(576, 128)
  const heads = HEAD_SIZES.map(n => r.dense(128, n))
  r.done('Symbol model')
  return { convs, fc, heads }
}

export function parseDigitModel(buffer: ArrayBuffer): DigitModel {
  const r = reader(buffer)
  const convs = [r.conv(1, 16), r.conv(16, 32), r.conv(32, 64)]
  const fc = r.dense(1152, 64)
  const out = r.dense(64, TUB_NUMBERS.length)
  r.done('Digit model')
  return { convs, fc, out }
}

function convReluPool(input: Float32Array, Hh: number, Ww: number, layer: Conv) {
  const { cin, cout, w, b } = layer
  const N = Hh * Ww
  const conv = new Float32Array(cout * N)
  for (let o = 0; o < cout; o++) {
    const outBase = o * N
    conv.fill(b[o], outBase, outBase + N)
    for (let c = 0; c < cin; c++) {
      const inBase = c * N
      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 3; kx++) {
          const wv = w[((o * cin + c) * 3 + ky) * 3 + kx]
          if (wv === 0) continue
          const dy = ky - 1, dx = kx - 1
          const yStart = Math.max(0, -dy), yEnd = Math.min(Hh, Hh - dy)
          const xStart = Math.max(0, -dx), xEnd = Math.min(Ww, Ww - dx)
          for (let y = yStart; y < yEnd; y++) {
            const orow = outBase + y * Ww
            const irow = inBase + (y + dy) * Ww + dx
            for (let x = xStart; x < xEnd; x++) conv[orow + x] += wv * input[irow + x]
          }
        }
      }
    }
  }
  const h2 = Hh >> 1, w2 = Ww >> 1
  const out = new Float32Array(cout * h2 * w2)
  for (let o = 0; o < cout; o++) {
    for (let y = 0; y < h2; y++) {
      for (let x = 0; x < w2; x++) {
        const i = o * N + 2 * y * Ww + 2 * x
        const m = Math.max(conv[i], conv[i + 1], conv[i + Ww], conv[i + Ww + 1])
        out[(o * h2 + y) * w2 + x] = m > 0 ? m : 0 // relu then pool == pool then relu
      }
    }
  }
  return out
}

function dense(layer: Dense, x: Float32Array, relu: boolean) {
  const out = new Float32Array(layer.n)
  for (let o = 0; o < layer.n; o++) {
    let s = layer.b[o]
    const row = o * layer.inputs
    for (let i = 0; i < layer.inputs; i++) s += layer.w[row + i] * x[i]
    out[o] = relu && s < 0 ? 0 : s
  }
  return out
}

function softmax(logits: Float32Array) {
  const max = Math.max(...logits)
  const e = Array.from(logits, v => Math.exp(v - max))
  const sum = e.reduce((a, b) => a + b, 0)
  return e.map(v => v / sum)
}

export function classify(model: SymbolModel, input: Float32Array) {
  let x = input, h = CROP, w = CROP
  for (const layer of model.convs) { x = convReluPool(x, h, w, layer); h >>= 1; w >>= 1 }
  const hidden = dense(model.fc, x, true)
  return model.heads.map(head => softmax(dense(head, hidden, false)))
}

export function readTubNumber(model: DigitModel, input: Float32Array) {
  let x = input, h = DIGIT_H, w = DIGIT_W
  for (const layer of model.convs) { x = convReluPool(x, h, w, layer); h >>= 1; w >>= 1 }
  return softmax(dense(model.out, dense(model.fc, x, true), false))
}

const argmax = (p: number[]) => p.indexOf(Math.max(...p))

export function detectCareSymbols(gray: Uint8Array, W: number, H: number, models: { symbols: SymbolModel; digits?: DigitModel }, options: { minConfidence?: number; textBoxes?: Box[] } = {}) {
  const ink = binarize(gray, W, H)
  const found: CareSymbolDetection[] = []
  for (const box of candidates(ink, W, H)) {
    // Skip components that sit on top of confidently-read words (letters like O, U, C)
    const boxArea = (box[2] - box[0]) * (box[3] - box[1])
    const onText = options.textBoxes?.some(t => {
      const ix = Math.max(0, Math.min(t[2], box[2]) - Math.max(t[0], box[0]))
      const iy = Math.max(0, Math.min(t[3], box[3]) - Math.max(t[1], box[1]))
      return ix * iy > 0.5 * boxArea
    })
    if (onText) continue
    const [base, crossed, dots, bars, detail] = classify(models.symbols, crop(ink, W, H, box))
    const b = argmax(base)
    if (b === 0) continue
    const confidence = base[b]
    if (confidence < (options.minConfidence ?? 0.7)) continue
    const symbol: CareSymbolDetection = {
      box, base: BASES[b], crossed: argmax(crossed) === 1, dots: argmax(dots), bars: argmax(bars),
      detail: DETAILS[argmax(detail)], confidence,
    }
    if (symbol.base === 'wash' && !symbol.crossed) {
      // A dedicated reader handles the temperature number inside the tub.
      const numbers = models.digits ? readTubNumber(models.digits, cropInner(ink, W, H, box)) : null
      const k = numbers ? argmax(numbers) : -1
      if (numbers && numbers[k] >= 0.8) {
        symbol.detail = TUB_NUMBERS[k]
        if (k > 0) symbol.dots = 0
      } else {
        symbol.detail = 'none'
        if (symbol.dots === 0) symbol.temperatureUncertain = true
      }
    }
    found.push(symbol)
  }
  return found.sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0])
}

// ---------- Symbols -> plain English ----------

const washTemps = ['', 'cold (30°C)', 'warm (40°C)', 'hot (50°C)', 'hot (60°C)', 'very hot (70°C)', 'very hot (95°C)']
const cycle = (bars: number) => bars === 1 ? ', permanent press cycle' : bars >= 2 ? ', gentle cycle' : ''

export function describeSymbol(s: CareSymbolDetection): { key: keyof GarmentAnalysis['washing_instructions']; text: string; natural?: boolean } {
  switch (s.base) {
    case 'wash': {
      if (s.crossed) return { key: 'wash', text: 'Do not wash' }
      const num = /^n(\d+)$/.exec(s.detail)?.[1]
      const temp = num ? ` at ${num}°C` : s.dots ? ` ${washTemps[s.dots]}` : ''
      const unsure = s.temperatureUncertain && !temp ? ' (check the temperature number on the label)' : ''
      return { key: 'wash', text: `Machine wash${temp}${cycle(s.bars)}${unsure}` }
    }
    case 'handwash':
      return { key: 'wash', text: s.crossed ? 'Do not wash' : 'Hand wash only' }
    case 'bleach':
      if (s.crossed) return { key: 'bleach', text: 'Do not bleach' }
      return { key: 'bleach', text: s.detail === 'nonchlorine' ? 'Only non-chlorine bleach when needed' : 'Any bleach when needed' }
    case 'dry': {
      const natural: Record<string, string> = { line: 'Line dry', drip: 'Drip dry', flat: 'Dry flat', hang: 'Hang to dry' }
      if (natural[s.detail]) return { key: 'dry', text: natural[s.detail], natural: true }
      if (s.crossed) return { key: 'dry', text: 'Do not tumble dry' }
      if (s.detail === 'tumble_noheat') return { key: 'dry', text: 'Tumble dry, no heat' }
      const heat = ['', ' low', ' medium', ' high'][Math.min(3, s.dots)]
      return { key: 'dry', text: `Tumble dry${heat}${cycle(s.bars)}` }
    }
    case 'iron': {
      if (s.crossed) return { key: 'iron', text: 'Do not iron' }
      const heat = ['', ' on low heat (max 110°C)', ' on medium heat (max 150°C)', ' on high heat (max 200°C)'][Math.min(3, s.dots)]
      return { key: 'iron', text: `Iron${heat}${s.detail === 'nosteam' ? ', no steam' : ''}` }
    }
    default: {
      if (s.crossed) return { key: 'dry_clean', text: 'Do not dry clean' }
      const letter: Record<string, string> = {
        P: 'Professional dry clean (P: any solvent except trichloroethylene)',
        F: 'Professional dry clean (F: petroleum solvent only)',
        W: 'Professional wet clean (W)',
      }
      return { key: 'dry_clean', text: (letter[s.detail] ?? 'Dry clean') + (s.bars ? ', gentle process' : '') }
    }
  }
}

export function symbolsToInstructions(symbols: CareSymbolDetection[]) {
  const result: GarmentAnalysis['washing_instructions'] = { wash: null, bleach: null, dry: null, iron: null, dry_clean: null }
  const best = new Map<string, { text: string; confidence: number }>()
  let naturalDry: { text: string; confidence: number } | null = null
  for (const s of symbols) {
    const d = describeSymbol(s)
    if (d.natural) {
      if (!naturalDry || s.confidence > naturalDry.confidence) naturalDry = { text: d.text, confidence: s.confidence }
      continue
    }
    const current = best.get(d.key)
    if (!current || s.confidence > current.confidence) best.set(d.key, { text: d.text, confidence: s.confidence })
  }
  for (const [key, value] of best) result[key as keyof typeof result] = value.text
  if (naturalDry) result.dry = result.dry ? `${result.dry} — ${naturalDry.text.toLowerCase()}` : naturalDry.text
  return result
}

// ---------- Browser loader ----------

let modelsPromise: Promise<{ symbols: SymbolModel; digits: DigitModel }> | null = null
export function loadSymbolModels(base = '/care-symbols') {
  const get = (name: string) => fetch(`${base}/${name}`).then(res => {
    if (!res.ok) throw new Error(`Could not load ${name} (${res.status}).`)
    return res.arrayBuffer()
  })
  modelsPromise ??= Promise.all([get('model.bin'), get('digits.bin')])
    .then(([symbols, digits]) => ({ symbols: parseModel(symbols), digits: parseDigitModel(digits) }))
    .catch(error => { modelsPromise = null; throw error })
  return modelsPromise
}
