import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/app/(frontend)/laundry/laundryColor.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText
const { evaluateColorWash, garmentWashHistoryKey } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

const whiteCotton = { id: 'white-tee', name: 'White T-shirt', color: 'White', fabric: '100% cotton' }
const blackCotton = { id: 'black-hoodie', name: 'Black hoodie', color: 'Black', fabric: 'Cotton blend' }
const blackPolyester = { id: 'black-active', name: 'Black active top', color: 'Black', fabric: 'Polyester & elastane' }
const indigoDenim = { id: 'jeans', name: 'Indigo jeans', color: 'Indigo blue', fabric: 'Denim' }

test('new black cotton with white cotton produces a deterministic warm-wash transfer explanation', () => {
  const result = evaluateColorWash([whiteCotton, blackCotton], {}, 'Warm')
  assert.match(result.messages.join(' '), /tint/)
  assert.match(result.variations[0], /dark dye/)
  assert.match(result.variations[1], /unfixed dye/)
})

test('cold water keeps a black-and-white load at lower visible transfer risk but explains separation', () => {
  const result = evaluateColorWash([whiteCotton, blackCotton], {}, 'Cold')
  assert.match(result.messages.join(' '), /No obvious color transfer/)
  assert.match(result.variations[0], /separate/)
})

test('material changes the explanation: new denim is higher risk than worn synthetic black', () => {
  const denim = evaluateColorWash([whiteCotton, indigoDenim], {}, 'Warm')
  const synthetic = evaluateColorWash([whiteCotton, blackPolyester], { [garmentWashHistoryKey(blackPolyester)]: 8 }, 'Warm')
  assert.match(denim.variations[0], /yarn surface/)
  assert.match(synthetic.messages.join(' '), /No obvious|tint/)
  assert.match(synthetic.variations[1], /Synthetic-fiber dyes/)
})

test('wash history is unique to each garment type-and-color combination', () => {
  const redTee = { id: 'tee', color: 'Deep red' }
  const greenTee = { id: 'tee', color: 'Forest green' }
  const history = { [garmentWashHistoryKey(redTee)]: 1 }

  assert.equal(garmentWashHistoryKey(redTee), 'tee::deep red')
  assert.equal(garmentWashHistoryKey({ id: 'tee', color: '  DEEP   RED ' }), 'tee::deep red')
  assert.equal(history[garmentWashHistoryKey(redTee)], 1)
  assert.equal(history[garmentWashHistoryKey(greenTee)] || 0, 0)
})
