import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/app/(frontend)/laundry/journal.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
const { journalSource, needsCapacityConfirmation } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

test('journal sections preserve legacy Fab Lab, Materials Lab, and laundry observations', () => {
  const entry = { id: 'old-1', note: '', items: [], outcomes: [], entryNumber: 1 }
  assert.equal(journalSource(entry), 'laundry')
  assert.equal(journalSource({ ...entry, note: 'Saved from Fab Lab' }), 'fab')
  assert.equal(journalSource({ ...entry, note: 'Saved from Materials Lab' }), 'fab')
  assert.equal(journalSource({ ...entry, id: 'chem-extra-123-water' }), 'fab')
  assert.equal(journalSource({ ...entry, source: 'fab' }), 'fab')
  assert.equal(journalSource({ ...entry, source: 'laundry', note: 'Saved from Fab Lab' }), 'laundry')
})

test('washer confirmation starts strictly above forty items', () => {
  for (const count of [0, 1, 39, 40]) assert.equal(needsCapacityConfirmation(count), false)
  for (const count of [41, 42, 100]) assert.equal(needsCapacityConfirmation(count), true)
})
