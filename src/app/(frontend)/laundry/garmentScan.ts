export type GarmentAnalysis = {
  color: {
    primary_hex: string | null
    name: string | null
    color_group: string | null
  } | null
  fabric: string | null
  washing_instructions: Record<string, string | null>
  tips: string[]
  label_confidence: string | null
  /** 'label' = read from the care label; 'photo' = estimated from the garment photo */
  fabric_source?: 'label' | 'photo' | null
  /** App category guessed from the garment photo (T-shirt, Sweater, Pants, …) */
  garment_kind?: string | null
}

export type GarmentAnalysisResponse = {
  ok: boolean
  error: string | null
  analysis: GarmentAnalysis | null
}

export const instructionKeys = [
  { key: 'wash', label: 'Wash' },
  { key: 'bleach', label: 'Bleach' },
  { key: 'dry', label: 'Dry' },
  { key: 'iron', label: 'Iron' },
  { key: 'dry_clean', label: 'Dry clean' },
] as const

export function fitImageWithin(width: number, height: number, maximum = 1024) {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 }
  const scale = Math.min(1, maximum / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export function jpegBase64(dataUrl: string) {
  const match = dataUrl.match(/^data:image\/jpeg;base64,(.+)$/)
  if (!match?.[1]) throw new Error('The image could not be converted to JPEG.')
  return match[1]
}

export function createGarmentRequestBody(garmentPhoto: string, labelPhoto: string) {
  return {
    ...(garmentPhoto ? { garmentImage: { data: jpegBase64(garmentPhoto), mimeType: 'image/jpeg' } } : {}),
    ...(labelPhoto ? { labelImage: { data: jpegBase64(labelPhoto), mimeType: 'image/jpeg' } } : {}),
  }
}

function textValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ')
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return textValue(record.text ?? record.instruction ?? record.value ?? record.description ?? record.message)
  }
  return ''
}

export function normalizeGarmentAnalysis(value: unknown): GarmentAnalysis {
  const outer = value && typeof value === 'object' ? value as Record<string, unknown> : {}
  const raw = (outer.analysis ?? outer.result ?? outer.data ?? outer) as Record<string, unknown>
  const rawColor = raw.color && typeof raw.color === 'object' ? raw.color as Record<string, unknown> : {}
  const rawInstructions = (raw.washing_instructions ?? raw.care_instructions ?? raw.care ?? {}) as Record<string, unknown>
  const fabric = textValue(raw.fabric)
  const rawTips = raw.tips
  const tips = Array.isArray(rawTips) ? rawTips.map(textValue).filter(Boolean) : textValue(rawTips) ? [textValue(rawTips)] : []
  const primaryHex = textValue(rawColor.primary_hex) || null
  const colorName = textValue(rawColor.name) || null
  const colorGroup = textValue(rawColor.color_group) || null
  const color = primaryHex || colorName || colorGroup ? { primary_hex: primaryHex, name: colorName, color_group: colorGroup } : null

  return {
    color,
    fabric: fabric || null,
    washing_instructions: {
      wash: textValue(rawInstructions.wash ?? rawInstructions.washing) || null,
      bleach: textValue(rawInstructions.bleach ?? rawInstructions.bleaching) || null,
      dry: textValue(rawInstructions.dry ?? rawInstructions.drying) || null,
      iron: textValue(rawInstructions.iron ?? rawInstructions.ironing) || null,
      dry_clean: textValue(rawInstructions.dry_clean ?? rawInstructions.dryClean ?? rawInstructions.dry_cleaning) || null,
    },
    tips,
    label_confidence: textValue(raw.label_confidence).toLowerCase() || null,
  }
}

export function normalizeGarmentResponse(value: unknown): GarmentAnalysisResponse {
  const response = value && typeof value === 'object' ? value as Record<string, unknown> : {}
  if (response.ok === false) {
    return {
      ok: false,
      error: textValue(response.error ?? response.message) || 'The scanner returned ok: false.',
      analysis: null,
    }
  }
  return { ok: true, error: null, analysis: normalizeGarmentAnalysis(value) }
}

function safeErrorText(value: unknown) {
  const text = textValue(value).replace(/\s+/g, ' ').trim()
  if (!text) return null
  return text
    .replace(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/gi, '[image data removed]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .slice(0, 240)
}

export async function scanFailureDetail(error: unknown) {
  const record = error && typeof error === 'object' ? error as Record<string, unknown> : null
  const context = record?.context

  if (context instanceof Response) {
    try {
      const payload = await context.clone().json()
      const response = normalizeGarmentResponse(payload)
      return response.ok ? safeErrorText(payload) : response.error
    } catch {
      try {
        return safeErrorText(await context.clone().text())
      } catch {
        // Use the SDK error message below when the response body cannot be read.
      }
    }
  }

  return safeErrorText(record?.message ?? error)
}

export function instructionText(analysis: GarmentAnalysis, key: typeof instructionKeys[number]['key']) {
  return analysis.washing_instructions[key] || null
}
