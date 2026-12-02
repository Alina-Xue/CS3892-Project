import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const compile = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const uri = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
const chemistry = uri(compile(readFileSync(new URL('../src/app/(frontend)/laundry/chemistry.ts', import.meta.url), 'utf8')))
const science = compile(readFileSync(new URL('../src/app/(frontend)/laundry/fabScience.ts', import.meta.url), 'utf8')).replaceAll("'./chemistry'", JSON.stringify(chemistry))
const { experiments, experimentObservation, stretchResponse, blendGuidance, waterPredictionFeedback, washTogetherFeedback, blendPropertyPredictions } = await import(uri(science))
const defaults = { heat: 25, moisture: true, agitation: 25, force: 50, repellent: false, washes: 1, detergent: true }

test('all five experiments have a prediction and material-specific explanation', () => {
  assert.deepEqual(experiments.map(e => e.id), ['water', 'felting', 'stretch', 'heat', 'dye'])
  for (const experiment of experiments) {
    assert.ok(experiment.question.length > 20)
    assert.ok(experiment.choices.length >= 2)
    for (const id of ['cotton', 'wool', 'silk', 'polyester', 'linen', 'denim', 'leather', 'nylon', 'spandex']) {
      const result = experimentObservation(experiment.id, id, defaults)
      assert.ok(result.title.length > 10)
      assert.ok(result.observation.length > 20)
      assert.ok(result.science.length > 40)
    }
  }
})

test('water comparison honors both samples and water-repellent finish', () => {
  const baseline = experimentObservation('water', 'cotton', defaults, 'polyester')
  assert.match(baseline.observation, /Cotton:.*Polyester:/)
  assert.match(baseline.observation, /hydrogen/)
  const finished = experimentObservation('water', 'cotton', { ...defaults, repellent: true }, 'wool')
  assert.match(finished.title, /finish/)
  assert.equal((finished.observation.match(/water-repellent finish/g) || []).length, 2)
})

test('wool scale interlocking needs moisture and movement, not a universal heat switch', () => {
  const wet = experimentObservation('felting', 'wool', { ...defaults, agitation: 80, heat: 0 })
  assert.match(wet.title, /can interlock/)
  assert.match(wet.observation, /encourage scale interlocking/)
  const dry = experimentObservation('felting', 'wool', { ...defaults, agitation: 80, heat: 100, moisture: false })
  assert.match(dry.title, /Less opportunity/)
  assert.match(dry.observation, /mostly separate/)
})

test('stretch force changes extension and release, with better elastane recovery', () => {
  assert.equal(stretchResponse('cotton', 0).extension, 0)
  assert.ok(stretchResponse('spandex', 100).extension > stretchResponse('cotton', 100).extension)
  const spandex = stretchResponse('spandex', 100)
  assert.ok(spandex.residual < spandex.extension / 10)
  assert.match(experimentObservation('stretch', 'nylon', { ...defaults, force: 0 }).observation, /original length/)
})

test('heat distinguishes cellulose shrinkage from synthetic thermal damage', () => {
  const hot = { ...defaults, heat: 100 }
  assert.match(experimentObservation('heat', 'cotton', hot).title, /not melting/)
  assert.match(experimentObservation('heat', 'nylon', hot).title, /polymer/)
  assert.match(experimentObservation('heat', 'spandex', hot).observation, /recovery/)
})

test('dye controls affect cycle count, heat, rubbing, detergent, and dye system', () => {
  assert.match(experimentObservation('dye', 'denim', { ...defaults, washes: 0 }).observation, /Baseline/)
  const harsh = experimentObservation('dye', 'denim', { ...defaults, heat: 100, agitation: 100, washes: 20 })
  assert.match(harsh.observation, /20 illustrative.*more rubbing.*higher heat/)
  assert.match(harsh.observation, /indigo/)
  assert.match(experimentObservation('dye', 'polyester', { ...defaults, heat: 100 }).observation, /migration/)
  assert.match(experimentObservation('dye', 'cotton', { ...defaults, detergent: false }).science, /Without detergent/)
})

test('blend predictions respect endpoints, same fibers, small elastane additions, and sock recipe', () => {
  assert.match(blendGuidance('wool', 'nylon', 0), /only nylon/)
  assert.doesNotMatch(blendGuidance('wool', 'nylon', 0), /felt/)
  assert.match(blendGuidance('cotton', 'cotton', 60), /same fiber/)
  assert.match(blendGuidance('cotton', 'spandex', 95), /small fraction/)
  assert.match(blendGuidance('wool', 'nylon', 80), /abrasion resistance/)
  assert.notEqual(blendGuidance('cotton', 'polyester', 20), blendGuidance('cotton', 'polyester', 80))
})

test('Explore water predictions affirm the model answer and explain other choices', () => {
  for (const id of ['cotton', 'linen', 'denim', 'silk']) assert.equal(waterPredictionFeedback(id, 'It wets readily').correct, true)
  for (const id of ['polyester', 'spandex']) assert.equal(waterPredictionFeedback(id, 'It mostly beads').correct, true)
  for (const id of ['wool', 'nylon', 'leather']) assert.equal(waterPredictionFeedback(id, 'It depends on the surface').correct, true)
  assert.match(waterPredictionFeedback('cotton', 'It mostly beads').title, /So close/)
  assert.match(waterPredictionFeedback('cotton', 'It wets readily').title, /Exactly/)
  assert.match(waterPredictionFeedback('polyester', 'It mostly beads').explanation, /does not guarantee beading/)
})

test('comparison decisions assess the actual pair, not every cold routine as safe', () => {
  assert.equal(washTogetherFeedback(['cotton', 'polyester'], 'Cold · gentle · air dry').correct, true)
  for (const delicate of ['wool', 'silk', 'leather']) {
    const feedback = washTogetherFeedback(['cotton', delicate], 'Cold · gentle · air dry')
    assert.equal(feedback.correct, false)
    assert.match(feedback.title, /Maybe not/)
  }
  assert.match(washTogetherFeedback(['cotton', 'leather'], 'Cold · gentle · air dry').explanation, /specialist/)
  assert.equal(washTogetherFeedback(['cotton', 'wool'], 'Separate and check labels').correct, true)
  assert.equal(washTogetherFeedback(['cotton', 'linen'], 'Hot · heavy · high heat').correct, false)
})

test('blend columns receive direct categories, sensitive-component care limits, and nonlinear stretch', () => {
  const a = { absorbency: { value: 5 }, stretch: { value: 2 }, heat: { value: 3 }, shrink: { value: 4 }, bleed: { value: 3 }, drying: { value: 2 } }
  const b = { absorbency: { value: 1 }, stretch: { value: 3 }, heat: { value: 5 }, shrink: { value: 1 }, bleed: { value: 2 }, drying: { value: 5 } }
  const blend = blendPropertyPredictions('cotton', 'polyester', 60, a, b)
  assert.deepEqual(blend, { absorbency: 'Moderate', stretch: 'Moderate', heat: 'High', shrink: 'High', bleed: 'Dye-dependent', drying: 'Moderate' })
  assert.equal(blendPropertyPredictions('cotton', 'spandex', 95, a, b).stretch, 'High')
  assert.equal(blendPropertyPredictions('cotton', 'polyester', 100, a, b).heat, 'Moderate')
  assert.equal(blendPropertyPredictions('cotton', 'polyester', 0, a, b).shrink, 'Low')
  assert.equal(blendPropertyPredictions('cotton', 'cotton', 50, a, a).absorbency, 'High')
  assert.notEqual(blendPropertyPredictions('cotton', 'polyester', 20, a, b).absorbency, blendPropertyPredictions('cotton', 'polyester', 80, a, b).absorbency)
})
