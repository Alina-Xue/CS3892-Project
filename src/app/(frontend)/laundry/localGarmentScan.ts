// On-device garment recognition: no API key, no server.
// - Color: k-means on the garment photo's pixels (canvas)
// - Care symbols: small CNN on symbol crops (localCareSymbols.ts)
// - Fabric + written care text: Tesseract.js OCR on the label photo, then keyword rules
// Output matches GarmentAnalysis so the existing scan UI works unchanged.

import type { GarmentAnalysis } from './garmentScan'
import { guessFabricFromPhoto, type FabricGuess } from './localFabricGuess'
import { detectCareSymbols, loadSymbolModels, symbolsToInstructions, toGray, type Box, type CareSymbolDetection } from './localCareSymbols'

// ---------- Color ----------

type RGB = [number, number, number]

// Names chosen to match the regexes in laundryColor.ts (light vs dye-releasing colors).
const palette: { name: string; group: string; rgb: RGB }[] = [
  { name: 'White', group: 'White', rgb: [245, 245, 242] },
  { name: 'Cream', group: 'Light', rgb: [240, 230, 205] },
  { name: 'Beige', group: 'Light', rgb: [215, 195, 160] },
  { name: 'Light gray', group: 'Light', rgb: [190, 190, 190] },
  { name: 'Charcoal gray', group: 'Dark', rgb: [75, 75, 78] },
  { name: 'Black', group: 'Black', rgb: [22, 22, 24] },
  { name: 'Navy', group: 'Blue', rgb: [30, 40, 80] },
  { name: 'Indigo', group: 'Blue', rgb: [50, 70, 110] },
  { name: 'Cobalt', group: 'Blue', rgb: [40, 80, 180] },
  { name: 'Light blue', group: 'Light', rgb: [160, 195, 230] },
  { name: 'Bright red', group: 'Red', rgb: [200, 30, 40] },
  { name: 'Burgundy', group: 'Red', rgb: [110, 25, 40] },
  { name: 'Pink', group: 'Red', rgb: [235, 160, 180] },
  { name: 'Orange', group: 'Yellow', rgb: [230, 120, 40] },
  { name: 'Yellow', group: 'Yellow', rgb: [235, 205, 60] },
  { name: 'Forest green', group: 'Green', rgb: [35, 85, 50] },
  { name: 'Olive green', group: 'Green', rgb: [110, 115, 60] },
  { name: 'Mint green', group: 'Light', rgb: [170, 220, 190] },
  { name: 'Purple', group: 'Dark', rgb: [100, 50, 130] },
  { name: 'Brown', group: 'Dark', rgb: [110, 70, 45] },
]

const toHex = ([r, g, b]: RGB) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')
const dist2 = (a: RGB, b: RGB) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

export function nearestColorName(rgb: RGB) {
  let best = palette[0]
  for (const entry of palette) if (dist2(rgb, entry.rgb) < dist2(rgb, best.rgb)) best = entry
  return best
}

/**
 * Dominant color from RGBA pixels. Uses the central area of the image (the garment is usually
 * in the middle) and returns the biggest k-means cluster.
 */
export function dominantColor(pixels: Uint8ClampedArray, width: number, height: number, k = 4) {
  const samples: RGB[] = []
  const x0 = Math.floor(width * 0.2), x1 = Math.ceil(width * 0.8)
  const y0 = Math.floor(height * 0.2), y1 = Math.ceil(height * 0.8)
  const step = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 4000)))
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const i = (y * width + x) * 4
      if (pixels[i + 3] < 128) continue
      samples.push([pixels[i], pixels[i + 1], pixels[i + 2]])
    }
  }
  if (!samples.length) return null

  // Deterministic init: spread centers across the sample list.
  let centers: RGB[] = Array.from({ length: Math.min(k, samples.length) }, (_, j) => [...samples[Math.floor((j * samples.length) / k)]] as RGB)
  let counts: number[] = []
  for (let iter = 0; iter < 10; iter++) {
    const sums = centers.map(() => [0, 0, 0])
    counts = centers.map(() => 0)
    for (const s of samples) {
      let bi = 0
      for (let c = 1; c < centers.length; c++) if (dist2(s, centers[c]) < dist2(s, centers[bi])) bi = c
      sums[bi][0] += s[0]; sums[bi][1] += s[1]; sums[bi][2] += s[2]; counts[bi]++
    }
    centers = centers.map((c, i) => counts[i] ? [sums[i][0] / counts[i], sums[i][1] / counts[i], sums[i][2] / counts[i]] as RGB : c)
  }
  const top = centers[counts.indexOf(Math.max(...counts))]
  const named = nearestColorName(top)
  return { primary_hex: toHex(top), name: named.name, color_group: named.group }
}

// ---------- Label text ----------

const fibers: [RegExp, string][] = [
  [/organic\s+cotton|cotton|coton|algod[oó]n|baumwolle/, 'cotton'],
  [/polyester|poliester/, 'polyester'],
  [/merino|wool|laine|lana|wolle/, 'wool'],
  [/cashmere/, 'cashmere'],
  [/silk|soie|seda/, 'silk'],
  [/linen|lin\b|lino/, 'linen'],
  [/nylon|polyamide|poliamida/, 'nylon'],
  [/elastane|spandex|lycra|elastan/, 'elastane'],
  [/viscose|rayon|viscosa/, 'viscose'],
  [/modal/, 'modal'],
  [/lyocell|tencel/, 'lyocell'],
  [/acrylic|acr[ií]lico/, 'acrylic'],
  [/leather/, 'leather'],
]

const NOT = String.raw`(?:do\s*not|don'?t|dont|no|never)`

/** Fix common OCR slips before matching. */
export function cleanOcrText(text: string) {
  return text
    .toLowerCase()
    .replace(/[|]/g, 'l')
    .replace(/(\d)\s*[°º*o]\s*c\b/g, '$1°c')
    .replace(/\bc0tton\b/g, 'cotton')
    .replace(/\bd0\b/g, 'do')
    .replace(/[ \t]+/g, ' ')
}

export function parseFabric(text: string): string | null {
  const t = cleanOcrText(text)
  const parts: string[] = []
  const seen = new Set<string>()
  // "60% cotton" and "cotton 60%"
  const re = /(\d{1,3})\s*%\s*([a-zà-ÿ]+(?:\s+[a-zà-ÿ]+)?)|([a-zà-ÿ]+)\s+(\d{1,3})\s*%/g
  for (const m of t.matchAll(re)) {
    const pct = m[1] ?? m[4]
    const word = m[2] ?? m[3]
    const fiber = fibers.find(([r]) => r.test(word))?.[1]
    if (fiber && !seen.has(fiber) && Number(pct) > 0 && Number(pct) <= 100) {
      seen.add(fiber)
      parts.push(`${Number(pct)}% ${fiber}`)
    }
  }
  if (parts.length) return parts.join(', ')
  const plain = fibers.filter(([r]) => r.test(t)).map(([, name]) => name)
  return plain.length ? [...new Set(plain)].join(', ') : null
}

function temperature(t: string) {
  const c = t.match(/(\d{2})\s*°\s*c/)
  if (c) return `${c[1]}°C`
  const f = t.match(/(\d{2,3})\s*°\s*f/)
  if (f) return `${f[1]}°F`
  if (/\bcold\b/.test(t)) return 'cold'
  if (/\bwarm\b/.test(t)) return 'warm'
  if (/\bhot\b/.test(t)) return 'hot'
  return null
}

export function parseCareInstructions(text: string): GarmentAnalysis['washing_instructions'] {
  const t = cleanOcrText(text).replace(/\n/g, ' ')
  const has = (pattern: string) => new RegExp(pattern).test(t)
  const gentle = has(String.raw`gentle|delicate|permanent press|wool cycle`)

  let wash: string | null = null
  if (has(String.raw`${NOT}\s+wash`)) wash = 'Do not wash'
  else if (has(String.raw`hand\s*wash`)) wash = 'Hand wash' + (temperature(t) ? `, ${temperature(t)}` : '')
  else if (has(String.raw`machine\s*wash|\bwash\b`) || temperature(t)) {
    const temp = temperature(t)
    wash = `Machine wash${temp ? (/°/.test(temp) ? ` at ${temp}` : ` ${temp}`) : ''}${gentle ? ', gentle cycle' : ''}`
  }

  let bleach: string | null = null
  if (has(String.raw`non[\s-]*chlorine|oxygen bleach|only non`)) bleach = 'Only non-chlorine bleach when needed'
  else if (has(String.raw`${NOT}\s+bleach|bleach\s*free`)) bleach = 'Do not bleach'
  else if (has(String.raw`bleach`)) bleach = 'Bleach when needed'

  let dry: string | null = null
  if (has(String.raw`${NOT}\s+tumble`)) dry = has(String.raw`dry\s*flat`) ? 'Do not tumble dry — dry flat' : has(String.raw`line\s*dry|hang`) ? 'Do not tumble dry — line dry' : 'Do not tumble dry'
  else if (has(String.raw`tumble\s*dry`)) {
    const heat = t.match(/tumble\s*dry\s*(low|medium|high|no heat)/)?.[1]
    dry = `Tumble dry${heat ? ` ${heat}` : ''}`
  } else if (has(String.raw`dry\s*flat`)) dry = 'Dry flat'
  else if (has(String.raw`line\s*dry|hang\s*(to\s*)?dry`)) dry = 'Line dry'
  else if (has(String.raw`drip\s*dry`)) dry = 'Drip dry'

  let iron: string | null = null
  if (has(String.raw`${NOT}\s+iron`)) iron = 'Do not iron'
  else if (has(String.raw`\biron`)) {
    const heat = t.match(/iron\s*(?:on\s*)?(low|cool|medium|warm|high|hot)/)?.[1]
    iron = `Iron${heat ? ` on ${heat} heat` : ''}${has(String.raw`no\s*steam|${NOT}\s+steam`) ? ', no steam' : ''}`
  }

  let dryClean: string | null = null
  if (has(String.raw`${NOT}\s+dry\s*clean`)) dryClean = 'Do not dry clean'
  else if (has(String.raw`dry\s*clean\s*only`)) dryClean = 'Dry clean only'
  else if (has(String.raw`dry\s*clean`)) dryClean = 'Can be dry cleaned'

  return { wash, bleach, dry, iron, dry_clean: dryClean }
}

export function buildAnalysis(input: {
  color: GarmentAnalysis['color']
  labelText: string | null
  ocrConfidence?: number
  symbols?: CareSymbolDetection[]
  fabricGuess?: FabricGuess | null
}): GarmentAnalysis {
  const text = input.labelText ?? ''
  const labelFabric = text ? parseFabric(text) : null
  // The label is authoritative; the photo estimate only fills in when the label gave no fabric.
  const guess = labelFabric ? null : input.fabricGuess ?? null
  const fabric = labelFabric ?? guess?.fabric ?? null
  const fromText = text ? parseCareInstructions(text) : { wash: null, bleach: null, dry: null, iron: null, dry_clean: null }
  const symbols = input.symbols ?? []
  const fromSymbols = symbolsToInstructions(symbols)
  // Symbols are the standard; written text fills in whatever the symbols did not cover.
  // If the tub's temperature number was unreadable, written text with a temperature wins.
  const washUncertain = symbols.some(s => s.base === 'wash' && s.temperatureUncertain)
  const textHasTemp = !!fromText.wash && /°|cold|warm|hot/i.test(fromText.wash)
  const care: GarmentAnalysis['washing_instructions'] = {
    wash: washUncertain && textHasTemp ? fromText.wash : fromSymbols.wash ?? fromText.wash,
    bleach: fromSymbols.bleach ?? fromText.bleach,
    dry: fromSymbols.dry ?? fromText.dry,
    iron: fromSymbols.iron ?? fromText.iron,
    dry_clean: fromSymbols.dry_clean ?? fromText.dry_clean,
  }
  const found = [labelFabric, ...Object.values(care)].filter(Boolean).length
  const hasLabel = input.labelText !== null || symbols.length > 0

  let confidence: string | null = null
  if (hasLabel) {
    confidence = found >= 4 ? 'high' : found >= 2 ? 'medium' : 'low'
    const weakSymbols = symbols.length > 0 && symbols.reduce((a, s) => a + s.confidence, 0) / symbols.length < 0.85
    if (confidence === 'high' && ((input.ocrConfidence ?? 100) < 55 && !symbols.length || weakSymbols)) confidence = 'medium'
  }

  const tips: string[] = []
  const group = input.color?.color_group
  if (group && ['Black', 'Dark', 'Blue', 'Red'].includes(group)) tips.push('Darker colors can release dye in the first few washes — wash with similar colors.')
  if (group && ['White', 'Light'].includes(group)) tips.push('Keep light colors away from new dark or red items to avoid tinting.')
  if (fabric && /wool|silk|cashmere/.test(fabric)) tips.push('Delicate fibers: use a gentle cycle or hand wash, and never wring.')
  if (fabric && /elastane/.test(fabric)) tips.push('Stretch fibers weaken with heat — avoid hot water and high dryer heat.')
  if (care.dry?.startsWith('Do not tumble')) tips.push('Air dry this item to keep its shape.')
  if (guess) tips.push(`Fabric ${guess.source === 'fallback' ? 'is a best guess' : 'estimated from the photo'} (${guess.basis}). Check the care label to confirm.`)
  if (symbols.length) tips.push(`Recognized ${symbols.length} care symbol${symbols.length === 1 ? '' : 's'} on the label.`)
  if (!care.wash && hasLabel) tips.push('Some instructions could not be read — check the label symbols yourself.')
  if (!tips.length) tips.push('When unsure, wash cold on a gentle cycle and air dry.')

  return {
    color: input.color, fabric, washing_instructions: care, tips, label_confidence: confidence,
    fabric_source: labelFabric ? 'label' : guess ? 'photo' : null,
    garment_kind: input.fabricGuess?.kind ?? null,
  }
}

// ---------- Browser-only runners ----------

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('The photo could not be opened.'))
    img.src = src
  })
}

async function colorFromPhoto(photo: string) {
  const img = await loadImage(photo)
  const scale = Math.min(1, 200 / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(1, Math.round(img.naturalWidth * scale))
  const h = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(img, 0, 0, w, h)
  return dominantColor(ctx.getImageData(0, 0, w, h).data, w, h)
}

/** Grayscale + contrast stretch + upscale small labels: helps Tesseract a lot. */
async function prepareLabel(photo: string): Promise<{ image: string; scale: number }> {
  const img = await loadImage(photo)
  const scale = Math.max(1, Math.min(2, 1600 / Math.max(img.naturalWidth, img.naturalHeight)))
  const w = Math.round(img.naturalWidth * scale)
  const h = Math.round(img.naturalHeight * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { image: photo, scale: 1 }
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const d = data.data
  let min = 255, max = 0
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    d[i] = g
    if (g < min) min = g
    if (g > max) max = g
  }
  const range = Math.max(1, max - min)
  for (let i = 0; i < d.length; i += 4) {
    const v = ((d[i] - min) / range) * 255
    d[i] = d[i + 1] = d[i + 2] = v
  }
  ctx.putImageData(data, 0, 0)
  return { image: canvas.toDataURL('image/png'), scale }
}

const labelVocabulary = new Set(('machine wash washing hand cold warm hot gentle delicate cycle permanent press tumble dry drying low medium high ' +
  'heat iron ironing steam bleach bleaching chlorine nonchlorine only clean cleaning professional flat line hang drip shade do not dont ' +
  'with like colors colours separately inside out reshape remove promptly cotton polyester wool silk linen nylon polyamide elastane spandex ' +
  'lycra viscose rayon modal acrylic cashmere lining shell made china vietnam india bangladesh turkey usa exclusive of decoration trim').split(' '))

type OcrWord = { text: string; confidence: number; bbox: { x0: number; y0: number; x1: number; y1: number } }
type OcrBlock = { paragraphs?: { lines?: { words?: OcrWord[] }[] }[] }

async function readLabel(photo: string, onProgress?: (message: string) => void) {
  const { createWorker } = await import('tesseract.js')
  onProgress?.('Loading the label reader…')
  // Worker and English language data are self-hosted in /public/tesseract.
  const worker = await createWorker('eng', 1, {
    workerPath: '/tesseract/worker.min.js',
    // The OCR engine (~4 MB) loads from the jsDelivr CDN; the photo itself never leaves the browser.
    corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.1.2',
    langPath: '/tesseract/lang',
    logger: (m: { status: string; progress: number }) => {
      if (m.status === 'recognizing text') onProgress?.(`Reading label text… ${Math.round(m.progress * 100)}%`)
    },
  })
  try {
    const prepared = await prepareLabel(photo)
    const { data } = await worker.recognize(prepared.image, {}, { text: true, blocks: true })
    const words = ((data.blocks ?? []) as OcrBlock[]).flatMap(b => b.paragraphs ?? []).flatMap(p => p.lines ?? []).flatMap(l => l.words ?? [])
    // Confidently-read real label words, so the symbol detector can ignore their letters (O, U, C…).
    // Only known vocabulary: Tesseract sometimes "reads" a symbol as a fake word like "XAH".
    const textBoxes: Box[] = words
      .filter(w => w.confidence >= 80 && labelVocabulary.has(w.text.toLowerCase().replace(/[^a-z]/g, '')))
      .map(w => [w.bbox.x0 / prepared.scale, w.bbox.y0 / prepared.scale, w.bbox.x1 / prepared.scale, w.bbox.y1 / prepared.scale])
    return { text: data.text ?? '', confidence: data.confidence, textBoxes }
  } finally {
    await worker.terminate()
  }
}

async function readSymbols(photo: string, textBoxes: Box[], onProgress?: (message: string) => void) {
  onProgress?.('Recognizing care symbols…')
  const [models, img] = await Promise.all([loadSymbolModels(), loadImage(photo)])
  const W = img.naturalWidth, H = img.naturalHeight
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.drawImage(img, 0, 0)
  const gray = toGray(ctx.getImageData(0, 0, W, H).data, W, H)
  return detectCareSymbols(gray, W, H, models, { textBoxes })
}

export async function analyzeGarmentLocally(photo: string, labelPhoto: string, onProgress?: (message: string) => void): Promise<GarmentAnalysis> {
  onProgress?.('Finding the main color…')
  const color = photo ? await colorFromPhoto(photo) : null
  const estimateFabric = async () => {
    if (!photo) return null
    try {
      return await guessFabricFromPhoto(photo, onProgress)
    } catch (error) {
      console.warn('fabric estimate skipped', error)
      return null
    }
  }
  if (!labelPhoto) return buildAnalysis({ color, labelText: null, fabricGuess: await estimateFabric() })

  const label = await readLabel(labelPhoto, onProgress)
  let symbols: CareSymbolDetection[] = []
  try {
    symbols = await readSymbols(labelPhoto, label.textBoxes, onProgress)
  } catch (error) {
    // Symbols are a bonus on top of OCR text: keep going if the model cannot load.
    console.warn('care symbol recognition skipped', error)
  }
  // Only estimate from the garment photo when the label did not state the fabric.
  const fabricGuess = parseFabric(label.text ?? '') ? null : await estimateFabric()
  return buildAnalysis({ color, labelText: label.text, ocrConfidence: label.confidence, symbols, fabricGuess })
}
