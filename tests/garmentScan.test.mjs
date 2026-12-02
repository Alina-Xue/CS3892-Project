import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/app/(frontend)/laundry/garmentScan.ts', import.meta.url), 'utf8')
const appSource = readFileSync(new URL('../src/app/(frontend)/laundry/App.tsx', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText
const { createGarmentRequestBody, fitImageWithin, jpegBase64, normalizeGarmentAnalysis, normalizeGarmentResponse, scanFailureDetail, instructionText, instructionKeys } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

test('garment scan images fit within 1024px without changing aspect ratio', () => {
  assert.deepEqual(fitImageWithin(2048, 1024), { width: 1024, height: 512 })
  assert.deepEqual(fitImageWithin(800, 1200), { width: 683, height: 1024 })
  assert.deepEqual(fitImageWithin(640, 480), { width: 640, height: 480 })
})

test('JPEG payload strips the data URL prefix and rejects other formats', () => {
  assert.equal(jpegBase64('data:image/jpeg;base64,YWJjZA=='), 'YWJjZA==')
  assert.throws(() => jpegBase64('data:image/png;base64,YWJjZA=='), /JPEG/)
})

test('analysis normalization supports response wrappers and all five care rows', () => {
  const analysis = normalizeGarmentAnalysis({
    result: {
      color: { primary_hex: '#244b6a', name: 'Indigo', color_group: 'Blue' },
      fabric: ['98% cotton', '2% elastane'],
      care_instructions: {
        washing: { text: 'Machine wash cold' },
        bleaching: 'Do not bleach',
        drying: 'Hang dry',
        ironing: 'Iron low',
        dryClean: 'Do not dry clean',
      },
      tips: ['Wash inside out'],
      label_confidence: 'low',
    },
  })

  assert.equal(analysis.color?.primary_hex, '#244b6a')
  assert.equal(analysis.fabric, '98% cotton, 2% elastane')
  assert.equal(analysis.label_confidence, 'low')
  assert.equal(instructionKeys.length, 5)
  assert.equal(instructionText(analysis, 'wash'), 'Machine wash cold')
  assert.equal(instructionText(analysis, 'dry_clean'), 'Do not dry clean')
})

test('request body includes only the uploaded JPEG images', () => {
  const garment = 'data:image/jpeg;base64,Z2FybWVudA=='
  const label = 'data:image/jpeg;base64,bGFiZWw='
  assert.deepEqual(createGarmentRequestBody(garment, ''), {
    garmentImage: { data: 'Z2FybWVudA==', mimeType: 'image/jpeg' },
  })
  assert.deepEqual(createGarmentRequestBody('', label), {
    labelImage: { data: 'bGFiZWw=', mimeType: 'image/jpeg' },
  })
  assert.deepEqual(Object.keys(createGarmentRequestBody(garment, label)), ['garmentImage', 'labelImage'])
})

test('missing analysis values remain null so empty result sections can be hidden', () => {
  const analysis = normalizeGarmentAnalysis({
    ok: true,
    color: null,
    fabric: null,
    washing_instructions: { wash: null, dry: 'Hang dry' },
  })
  assert.equal(analysis.color, null)
  assert.equal(analysis.fabric, null)
  assert.equal(instructionText(analysis, 'wash'), null)
  assert.equal(instructionText(analysis, 'dry'), 'Hang dry')
})

test('ok false responses preserve their error text for on-screen diagnostics', () => {
  assert.deepEqual(normalizeGarmentResponse({ ok: false, error: 'No garment could be identified.' }), {
    ok: false,
    error: 'No garment could be identified.',
    analysis: null,
  })
})

test('function invocation errors expose safe diagnostic text without image data', async () => {
  assert.equal(await scanFailureDetail(new Error('Failed to fetch')), 'Failed to fetch')
  assert.equal(
    await scanFailureDetail({ context: new Response(JSON.stringify({ ok: false, error: 'Invalid image format.' }), { headers: { 'Content-Type': 'application/json' } }) }),
    'Invalid image format.',
  )
  assert.equal(
    await scanFailureDetail(new Error('data:image/jpeg;base64,ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')),
    '[image data removed]',
  )
})

test('the client scans on-device with optional images and renders response guidance', () => {
  assert.match(appSource, /analyzeGarmentLocally\(photo,\s*labelPhoto/)
  assert.doesNotMatch(appSource, /supabase\.functions\.invoke/)
  assert.match(appSource, /disabled=\{\(!photo && !labelPhoto\) \|\| scanLoading\}/)
  assert.match(appSource, /console\.error\('local garment scan failed'/)
  assert.match(appSource, /Add a care label photo for exact washing instructions\./)
  assert.match(appSource, /Reading your label…/)
})
