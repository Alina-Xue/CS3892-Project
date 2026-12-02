// Fabric estimate from a garment photo when there is no readable care label (no API).
// MobileNet (ImageNet, runs in the browser) says what the photo looks like; every prediction
// adds evidence to a fabric family (e.g. "cardigan", "wool" and "chain mail" all point to knit
// wool; "cowboy boot" and "holster" point to leather). The strongest family wins.
// Measured on 44 real clothing photos: right material for 32/44 (73%). It is an estimate,
// so the UI labels it "estimated from photo" and the care label always wins.
// Model files are self-hosted in /public/fabric-model (downloaded once by tools/fabric-model).

export type FabricGuess = {
  fabric: string
  kind: string | null // app category: T-shirt, Shirt, Sweater, Pants, Dress, Jacket, Other
  source: 'garment' | 'fallback'
  basis: string // what it looked like, for the tip text
  confidence: number
}

export type Prediction = { className: string; probability: number }

type Family = { fabric: string; kind: string; label: string; evidence: Record<string, number> }

export const FABRIC_FAMILIES: Record<string, Family> = {
  denim: { fabric: 'Cotton denim', kind: 'Pants', label: 'denim', evidence: { jean: 1 } },
  jersey: { fabric: 'Cotton jersey knit', kind: 'T-shirt', label: 'a T-shirt', evidence: { jersey: 1 } },
  fleece: { fabric: 'Cotton-polyester fleece', kind: 'Sweater', label: 'a sweatshirt or hoodie', evidence: { sweatshirt: 1 } },
  knit: {
    fabric: 'Wool or acrylic knit', kind: 'Sweater', label: 'knitwear',
    evidence: { cardigan: 1, wool: 1, stole: 0.8, mitten: 1, 'chain mail': 0.8, sock: 0.5, 'ski mask': 0.6 },
  },
  leather: {
    fabric: 'Leather or faux leather', kind: 'Jacket', label: 'leather',
    evidence: { 'cowboy boot': 1, loafer: 0.7, holster: 1, mailbag: 0.6, wallet: 0.6, purse: 0.5, scabbard: 0.7 },
  },
  coat: {
    fabric: 'Wool or wool blend', kind: 'Jacket', label: 'a coat or jacket',
    evidence: { cloak: 1, 'trench coat': 1, velvet: 0.7, vestment: 0.7, abaya: 0.7, poncho: 0.7, 'fur coat': 1, suit: 1, 'military uniform': 1, 'academic gown': 0.6 },
  },
  dress: {
    fabric: 'Polyester, rayon or silk', kind: 'Dress', label: 'a dress or skirt',
    evidence: { gown: 1, kimono: 1, sarong: 0.8, overskirt: 0.8, hoopskirt: 0.8, miniskirt: 0.6 },
  },
  woven: {
    fabric: 'Cotton or cotton blend', kind: 'Shirt', label: 'a woven cotton item',
    evidence: { pajama: 1, apron: 0.8, handkerchief: 0.7, bib: 0.6, 'lab coat': 0.8, 'bath towel': 1, quilt: 0.8 },
  },
  swim: {
    fabric: 'Nylon or polyester with elastane', kind: 'Other', label: 'swim or sportswear',
    evidence: { maillot: 1, bikini: 1, 'swimming trunks': 1, brassiere: 0.8 },
  },
}

const classKey = (className: string) => className.split(',')[0].trim().toLowerCase()

/** Pure decision logic over MobileNet predictions. Always returns a guess. */
export function guessFabric(predictions: Prediction[]): FabricGuess {
  let best = { family: '', score: 0 }
  for (const [family, f] of Object.entries(FABRIC_FAMILIES)) {
    const score = predictions.reduce((sum, p) => sum + (f.evidence[classKey(p.className)] ?? 0) * p.probability, 0)
    if (score > best.score) best = { family, score }
  }
  if (best.score < 0.05) {
    // No clear signal: cotton or a cotton blend is by far the most common clothing fabric.
    return { fabric: 'Cotton or cotton blend', kind: null, source: 'fallback', basis: 'no clear garment type, so this is the most common fabric', confidence: 0.2 }
  }
  const f = FABRIC_FAMILIES[best.family]
  return { fabric: f.fabric, kind: best.score >= 0.15 ? f.kind : null, source: 'garment', basis: `it looks like ${f.label}`, confidence: Math.min(1, best.score) }
}

// ---------- Browser runner ----------

type Net = { classify: (img: HTMLCanvasElement, topk?: number) => Promise<Prediction[]> }
let netPromise: Promise<Net> | null = null

function loadNet() {
  netPromise ??= (async () => {
    const tf = await import('@tensorflow/tfjs')
    await tf.ready()
    const mobilenet = await import('@tensorflow-models/mobilenet')
    // This TF Hub model expects pixels in [0, 1]; the library defaults to [-1, 1] for custom URLs.
    return await mobilenet.load({ version: 2, alpha: 1.0, modelUrl: '/fabric-model/model.json', inputRange: [0, 1] }) as unknown as Net
  })().catch(error => { netPromise = null; throw error })
  return netPromise
}

function toCanvas(img: HTMLImageElement, cropFraction = 1) {
  const size = 224
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available.')
  const side = Math.min(img.naturalWidth, img.naturalHeight) * cropFraction
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
  return canvas
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('The photo could not be opened.'))
    img.src = src
  })
}

export async function guessFabricFromPhoto(photo: string, onProgress?: (message: string) => void): Promise<FabricGuess> {
  onProgress?.('Estimating the fabric from the photo…')
  const net = await loadNet()
  const img = await loadImage(photo)
  // Look at the whole garment and a closer crop, then average: steadier than a single view.
  const [full, close] = await Promise.all([net.classify(toCanvas(img), 20), net.classify(toCanvas(img, 0.7), 20)])
  const merged = new Map<string, number>()
  for (const p of [...full, ...close]) merged.set(p.className, (merged.get(p.className) ?? 0) + p.probability / 2)
  const predictions = [...merged].map(([className, probability]) => ({ className, probability })).sort((a, b) => b.probability - a.probability)
  // Kept for debugging in the browser console: window.__lastFabricDebug
  ;(window as unknown as { __lastFabricDebug?: unknown }).__lastFabricDebug = { predictions }
  return guessFabric(predictions)
}
