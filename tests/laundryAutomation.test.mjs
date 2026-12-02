import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

const compile = file => ts.transpileModule(readFileSync(new URL(`../src/app/(frontend)/laundry/${file}`, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const dataUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
const engine = dataUrl(compile('laundryLogic.ts'))
const scratch = dataUrl(compile('scratchLogic.ts').replace("'./laundryLogic'", JSON.stringify(engine)))
const code = compile('laundryAutomation.ts').replace("'./laundryLogic'", JSON.stringify(engine)).replace("'./scratchLogic'", JSON.stringify(scratch))
const { automationProfile, laundryAutomationPlan, actionSettings } = await import(dataUrl(code))
const rule = (conditions, actions) => ({ id: 'rule', name: 'My rule', enabled: true, join: 'AND', conditions, actions, elseActions: [], hasThen: true })
const red = { id: 'custom-shirt', name: 'My red shirt', kind: 'Shirt', fabric: 'Cotton', color: 'Bright red', wash: 'Machine wash cold', dry: 'Tumble dry low', washes: 0 }
const white = { ...red, id: 'tee', name: 'White tee', color: 'White', washes: 4 }
const leggings = { ...red, id: 'custom-leggings', name: 'My leggings', kind: 'Leggings', fabric: '90% polyester, 10% spandex', color: 'Black', wash: 'Machine wash cold, gentle', dry: 'Do not tumble dry' }

test('real wardrobe profiles use fabric, selected color, labels, and actual wash history', () => {
  assert.equal(automationProfile(red).newDye, true)
  assert.equal(automationProfile(red, 4).newDye, false)
  assert.equal(automationProfile(white).color, 'white')
  assert.ok(automationProfile(leggings).fibers.includes('elastane'))
  assert.equal(automationProfile(leggings).care.maxDryHeat, 'none')
})

test('blocks configure real Laundry Lab wash and drying control values', () => {
  const plan = laundryAutomationPlan([leggings], [rule(['elastane'], ['cold', 'gentle', 'airDry'])])
  assert.equal(plan.result.traces[0].matched, true)
  assert.deepEqual(plan.wash, { Temperature: 'Cold', Cycle: 'Delicate' })
  assert.equal(plan.dryMethod, 'hang')
  assert.equal(plan.dryerHeat, undefined)
  assert.deepEqual(plan.blockers, [])
})

test('same blocks re-evaluate against changes to the actual basket without altering it', () => {
  const rules = [rule(['red', 'white'], ['separate'])]
  const basket = [red, white]
  const before = JSON.stringify(basket)
  assert.match(laundryAutomationPlan(basket, rules).blockers.join(' '), /separate/)
  assert.equal(JSON.stringify(basket), before)
  assert.equal(laundryAutomationPlan([white], rules).result.traces[0].matched, false)
  assert.deepEqual(laundryAutomationPlan([white], rules).blockers, [])
})

test('care feedback does not replace an explicit block answer with inferred settings', () => {
  const high = laundryAutomationPlan([leggings], [rule(['elastane'], ['highHeat'])])
  assert.equal(high.dryMethod, undefined)
  assert.equal(high.dryerHeat, 'High heat')
  assert.deepEqual(high.wash, {})
  assert.match(high.result.warnings.join(' '), /may conflict/)
  assert.ok(laundryAutomationPlan([red], []).blockers.length > 0)
})

test('red and white cold-water rule locks temperature only', () => {
  const plan = laundryAutomationPlan([red, white], [rule(['red', 'white'], ['cold'])])
  assert.deepEqual(plan.wash, { Temperature: 'Cold' })
  assert.deepEqual(plan.locks, { Temperature: 'Cold' })
  assert.equal(plan.dryMethod, undefined)
  assert.equal(plan.dryerHeat, undefined)
  const manual = { Temperature: 'Warm', Cycle: 'Heavy', Spin: 'High' }
  assert.deepEqual({ ...manual, ...plan.wash }, { Temperature: 'Cold', Cycle: 'Heavy', Spin: 'High' })
})

test('unmatched and warning-only rules set nothing', () => {
  for (const rules of [[rule(['silk'], ['cold', 'gentle', 'airDry'])], [rule(['red'], ['warning'])]]) {
    const plan = laundryAutomationPlan([red], rules)
    assert.deepEqual(plan.wash, {})
    assert.deepEqual(plan.locks, {})
    assert.equal(plan.dryMethod, undefined)
    assert.equal(plan.dryerHeat, undefined)
  }
})

test('every wash, spin, dryer heat, and drying method control has exactly one action block', async () => {
  const { actionGroups, actionLabels } = await import(engine)
  const grouped = actionGroups.flatMap(group => group.actions)
  assert.equal(grouped.length, new Set(grouped).size)
  assert.deepEqual([...grouped].sort(), Object.keys(actionLabels).sort())
  for (const [setting, values] of Object.entries({
    Temperature: ['Cold', 'Warm', 'Hot'],
    Cycle: ['Normal', 'Delicate', 'Heavy', 'Hand wash'],
    Spin: ['Low', 'Medium', 'High'],
    dryerHeat: ['No heat', 'Low heat', 'Medium heat', 'High heat'],
    dryMethod: ['hang', 'dryer'],
  })) {
    assert.deepEqual(Object.values(actionSettings).filter(item => item.setting === setting).map(item => item.value).sort(), [...values].sort())
  }
  for (const [action, mapping] of Object.entries(actionSettings)) {
    const plan = laundryAutomationPlan([red], [rule(['red'], [action])])
    assert.deepEqual(plan.locks, { [mapping.setting]: mapping.value })
  }
})

test('conflicting blocks leave only their setting manual and report the conflict', () => {
  const plan = laundryAutomationPlan([red], [rule(['red'], ['cold', 'warm', 'spinHigh'])])
  assert.match(plan.blockers.join(' '), /Temperature/)
  assert.deepEqual(plan.locks, { Spin: 'High' })
  assert.deepEqual(plan.wash, { Spin: 'High' })
})

test('Fab Lab no longer selects its own clothes and shares blocks through the app', () => {
  const read = file => readFileSync(new URL(`../src/app/(frontend)/laundry/${file}`, import.meta.url), 'utf8')
  assert.doesNotMatch(read('LaundryLogic.tsx'), /sampleLogicGarments|setSelected|runCustomLogic/)
  assert.match(read('LaundryLogic.tsx'), /Apply to Laundry Lab/)
  assert.match(read('App.tsx'), /onLogicRulesChange=\{setLogicRules\}/)
  assert.match(read('App.tsx'), /setWash\(current => \(\{ \.\.\.current, \.\.\.automation.wash \}\)\)/)
  assert.match(read('App.tsx'), /Locked by block/)
  assert.doesNotMatch(read('App.tsx'), /disabled=\{automationEnabled\}/)
})
