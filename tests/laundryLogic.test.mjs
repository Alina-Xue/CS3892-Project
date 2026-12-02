import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/app/(frontend)/laundry/laundryLogic.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText
const { runCustomLogic, runStandardLogic, ruleSentence, sampleLogicGarments } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

const load = (...ids) => sampleLogicGarments.filter(item => ids.includes(item.id))

test('standard logic separates new red dye from white garments', () => {
  const result = runStandardLogic(load('red-shirt', 'white-socks'))
  assert.equal(result.water, 'Cold water')
  assert.equal(result.separation, 'Separate into compatible loads')
  assert.match(result.warnings.join(' '), /does not guarantee safety/)
})

test('a user rule that only selects cold water does not silently solve dye-transfer risk', () => {
  const result = runCustomLogic(load('red-shirt', 'white-socks'), [{
    id: 'cold-only',
    name: 'Cold for red and white',
    enabled: true,
    join: 'AND',
    conditions: ['red', 'white'],
    actions: ['cold'],
    elseActions: [],
  }])
  assert.equal(result.traces[0].matched, true)
  assert.match(result.separation, /risk remains/)
  assert.match(result.warnings.join(' '), /dye-risk/)
})

test('AND and OR rules record why they matched or failed', () => {
  const result = runCustomLogic(load('wool-sweater'), [
    { id: 'and', name: 'Wool and silk', enabled: true, join: 'AND', conditions: ['wool', 'silk'], actions: ['gentle'], elseActions: [] },
    { id: 'or', name: 'Wool or silk', enabled: true, join: 'OR', conditions: ['wool', 'silk'], actions: ['airDry'], elseActions: [] },
  ])
  assert.equal(result.traces[0].matched, false)
  assert.equal(result.traces[1].matched, true)
  assert.match(result.traces[0].explanation, /true AND .*false/)
  assert.match(result.traces[1].explanation, /THEN actions applied/)
})

test('care-label safety overrides a user high-heat action and reports the conflict', () => {
  const result = runCustomLogic(load('gym-leggings'), [{
    id: 'heat',
    name: 'Dry everything hot',
    enabled: true,
    join: 'AND',
    conditions: ['elastane'],
    actions: ['highHeat'],
    elseActions: [],
  }])
  assert.equal(result.drying, 'Air dry')
  assert.match(result.conflicts.join(' '), /care-label limit/)
  assert.match(result.warnings.join(' '), /not applied/)
})

test('plain-language previews preserve conditions, connectors, actions, and ELSE', () => {
  const sentence = ruleSentence({
    id: 'preview',
    name: 'Preview',
    enabled: true,
    join: 'OR',
    conditions: ['silk', 'delicate'],
    actions: ['gentle'],
    elseActions: ['normal'],
  })
  assert.match(sentence, /silk OR load includes a delicate item/)
  assert.match(sentence, /delicate cycle/)
  assert.match(sentence, /Otherwise, choose a normal cycle/)
})
