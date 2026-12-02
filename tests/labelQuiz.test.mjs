import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const source = readFileSync(new URL('../src/app/(frontend)/laundry/labelQuiz.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText
const { careLabelQuestions } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

test('Label Lab practice covers each care-symbol family', () => {
  assert.deepEqual(new Set(careLabelQuestions.map(question => question.symbol.type)), new Set(['wash', 'bleach', 'tumble', 'dry', 'iron', 'dryclean']))
  assert.equal(new Set(careLabelQuestions.map(question => question.id)).size, careLabelQuestions.length)
  assert.equal(new Set(careLabelQuestions.map(question => question.prompt)).size, careLabelQuestions.length)
})

test('every practice question has unique choices, a correct answer, and feedback', () => {
  for (const question of careLabelQuestions) {
    assert.equal(question.choices.length, 4)
    assert.equal(new Set(question.choices).size, 4)
    assert.ok(question.answer >= 0 && question.answer < question.choices.length)
    assert.ok(question.explanation.length > 25)
  }
})
