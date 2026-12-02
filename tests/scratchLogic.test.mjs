import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const url = name => new URL(`../src/app/(frontend)/laundry/${name}`, import.meta.url)
const transpile = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const dataUrl = js => `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`
const engineUrl = dataUrl(transpile(readFileSync(url('laundryLogic.ts'), 'utf8')))
const source = transpile(readFileSync(url('scratchLogic.ts'), 'utf8')).replace("'./laundryLogic'", JSON.stringify(engineUrl))
const { newScratchRule, addScratchBlock, scratchRuleComplete, isPaletteBlock } = await import(dataUrl(source))
const { runCustomLogic, sampleLogicGarments } = await import(engineUrl)

test('Scratch rules require IF, a condition, THEN, and an action', () => {
  let rule = newScratchRule('test')
  assert.equal(scratchRuleComplete(rule), false)
  rule = addScratchBlock(rule, 'condition:red')
  assert.equal(addScratchBlock(rule, 'action:cold').actions.length, 0)
  rule = addScratchBlock(rule, 'THEN')
  assert.equal(scratchRuleComplete(rule), false)
  rule = addScratchBlock(rule, 'action:cold')
  assert.equal(scratchRuleComplete(rule), true)
  assert.equal(addScratchBlock(rule, 'action:cold').actions.length, 1)
})

test('a connected block stack runs against the selected clothes', () => {
  let rule = newScratchRule('color-rule')
  for (const block of ['condition:red', 'condition:white', 'THEN', 'action:separate']) {
    rule = addScratchBlock(rule, block)
  }
  const result = runCustomLogic(sampleLogicGarments.filter(item => ['red-shirt', 'white-socks'].includes(item.id)), [rule])
  assert.equal(result.traces[0].matched, true)
  assert.equal(result.separation, 'Separate into compatible loads')
})

test('only known palette values are accepted from a drop', () => {
  for (const value of ['IF', 'THEN', 'condition:wool', 'action:airDry']) assert.equal(isPaletteBlock(value), true)
  for (const value of ['', 'condition:unknown', 'action:__proto__', 'untrusted']) assert.equal(isPaletteBlock(value), false)
})
