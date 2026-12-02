import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

// Exercise the actual TypeScript model without adding a test-runner dependency.
const source = readFileSync(new URL('../src/app/(frontend)/laundry/chemistry.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText
const { chemistry, materialScience, benchObservation, materialForOutcome, predictFabricChange, wettingObservation, blendObservation, dyeObservation, detergentObservation } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

test('Fab Lab offers nine supported fabrics and excludes faux fur', () => {
  const source = readFileSync(new URL('../src/app/(frontend)/laundry/MaterialsLab.tsx', import.meta.url), 'utf8')
  const ast = ts.createSourceFile('MaterialsLab.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const declaration = ast.statements.filter(ts.isVariableStatement)
    .flatMap(statement => [...statement.declarationList.declarations])
    .find(declaration => declaration.name.getText(ast) === 'materials')
  assert.ok(declaration && ts.isArrayLiteralExpression(declaration.initializer))
  const ids = declaration.initializer.elements.map(material => material.properties
    .find(property => property.name.getText(ast) === 'id').initializer.text)
  assert.deepEqual(ids, ['cotton', 'wool', 'silk', 'polyester', 'linen', 'denim', 'leather', 'nylon', 'spandex'])
  for (const id of ids) assert.ok(chemistry[id])
})

test('all chemistry profiles support every experiment setting', () => {
  assert.equal(Object.keys(chemistry).length, 10)
  for (const id of Object.keys(chemistry)) {
    for (const water of ['Cold', 'Warm', 'Hot'])
      for (const action of ['Gentle', 'Normal', 'Heavy'])
        for (const drying of ['Low heat', 'High heat', 'Hang dry']) {
          const result = predictFabricChange(id, { water, action, drying })
          assert.ok(result.change.length > 20, id)
          assert.ok(result.science.length > 20, id)
          assert.deepEqual(result.contributors, [`${water.toLowerCase()} water`, `${action.toLowerCase()} action`, drying.toLowerCase()])
        }
  }
})

test('wool felting requires water and movement in the bench, unlike cellulose relaxation', () => {
  assert.match(benchObservation('wool', { heat: 90, water: 80, agitation: 90 }), /interlocking/)
  assert.match(benchObservation('wool', { heat: 90, water: 0, agitation: 90 }), /mostly separate/)
  assert.match(benchObservation('cotton', { heat: 90, water: 80, agitation: 90 }), /Hydrogen|hydrogen/)
})

test('spandex high heat explains loss of recovery, not just shrinkage', () => {
  const result = predictFabricChange('spandex', { water: 'Cold', action: 'Gentle', drying: 'High heat' })
  assert.match(result.change, /recovered less/)
  assert.match(result.science, /looser/)
})

test('leather never recommends ordinary washing, including gentle cold settings', () => {
  assert.match(predictFabricChange('leather', { water: 'Cold', action: 'Gentle', drying: 'Hang dry' }).science, /specialist care/)
})

test('why links map dye, wool, silk, and stretch outcomes to their actual mechanisms', () => {
  assert.equal(materialForOutcome('Some red dye transferred', 'Cotton'), 'denim')
  assert.equal(materialForOutcome('The sweater shrank noticeably', '100% wool'), 'wool')
  assert.equal(materialForOutcome('Blouse lost sheen', '100% silk'), 'silk')
  assert.equal(materialForOutcome('Elastic fibers lost stretch recovery', 'Polyester & elastane'), 'spandex')
  assert.equal(materialForOutcome('Shape held steady', 'Nylon'), 'nylon')
})

test('slider extremes provide nonempty material-specific feedback', () => {
  for (const id of Object.keys(chemistry)) {
    assert.notEqual(benchObservation(id, { heat: 0, water: 0, agitation: 0 }), benchObservation(id, { heat: 100, water: 100, agitation: 100 }), id)
  }
})

test('reference profiles separate construction, fiber, exposures, and reversibility', () => {
  for (const id of Object.keys(chemistry)) {
    for (const field of ['construction', 'fiber', 'water', 'heat', 'agitation', 'reversibility']) {
      assert.ok(materialScience[id][field].length > 30, `${id}: ${field}`)
    }
  }
  assert.match(materialScience.leather.construction, /No weave or knit/)
  assert.match(materialScience.denim.construction, /construction, not a fiber/)
  assert.match(chemistry.silk.molecular, /β-sheet/)
  assert.match(chemistry.spandex.molecular, /physical cross-links/)
  assert.match(materialScience['faux-fur'].reversibility, /not profiled/)
})

test('bench does not hide heat, water, or abrasion behind another exposure', () => {
  const denim = benchObservation('denim', { heat: 100, water: 100, agitation: 100 })
  assert.match(denim, /swells/)
  assert.match(denim, /relax\/shrink/)
  assert.match(denim, /Abrasion/)
  const nylon = benchObservation('nylon', { heat: 20, water: 100, agitation: 20 })
  assert.match(nylon, /Amide.*plasticize/)
  assert.match(benchObservation('cotton', { heat: 100, water: 0, agitation: 0 }), /does not melt/)
})

test('simulated outcomes keep fading separate from dimensional and fiber damage', () => {
  const denim = predictFabricChange('denim', { water: 'Hot', action: 'Heavy', drying: 'High heat' })
  assert.match(denim.change, /smaller.*fade/)
  assert.match(denim.science, /color loss is not itself proof/)
  assert.match(predictFabricChange('silk', { water: 'Cold', action: 'Normal', drying: 'Hang dry' }).science, /reduced strength/)
  const wool = predictFabricChange('wool', { water: 'Hot', action: 'Gentle', drying: 'Hang dry' })
  assert.match(wool.science, /Felting also requires/)
  assert.doesNotMatch(wool.science, /Dryer tumbling/)
})

test('water-repellent finishes override surface wetting, not fiber chemistry', () => {
  assert.match(wettingObservation('cotton', true), /bead.*absorbent/)
  assert.match(wettingObservation('cotton', false), /hydrogen-bond/)
  assert.match(wettingObservation('nylon', false), /Amide/)
  assert.match(wettingObservation('leather', false), /finish/)
})

test('dye lab accounts for baseline, dye class, rubbing, and heat without universal rates', () => {
  assert.match(dyeObservation('Indigo', 0, true, true), /Baseline/)
  assert.match(dyeObservation('Indigo', 10, true, false), /Abrasion wears/)
  assert.match(dyeObservation('Indigo', 10, false, false), /ring is better retained/)
  assert.match(dyeObservation('Reactive', 10, true, false), /covalently.*plateau/)
  assert.match(dyeObservation('Disperse', 10, true, true), /migration\/sublimation/)
  assert.match(dyeObservation('Disperse', 10, true, false), /less heat-driven/)
  assert.match(dyeObservation('Acid', 10, true, false), /ionically/)
})

test('protease works independently of surfactants and risks depend on conditions', () => {
  const egg = detergentObservation('Egg', false, true, 'Warm', false)
  assert.match(egg, /Without surfactants/)
  assert.match(egg, /Protease hydrolyzes/)
  assert.match(egg, /dose, pH, temperature, time/)
  assert.match(egg, /does not digest PET or nylon/)
  assert.match(detergentObservation('Oil', true, true, 'Hot', true), /lipase/)
  assert.match(detergentObservation('Egg', true, false, 'Hot', false), /deactivate some enzymes/)
  assert.match(detergentObservation('Oil', true, false, 'Cold', true), /coating.*absorbency/)
})

test('blend explorer uses every selected pair and its actual material mechanisms', () => {
  for (const first of Object.keys(chemistry)) {
    for (const second of Object.keys(chemistry)) {
      const result = blendObservation([first, second], 30)
      assert.equal(result.composition, `30% ${chemistry[first].name} / 70% ${chemistry[second].name}`)
      for (const exposure of ['water', 'heat', 'agitation']) {
        assert.ok(result[exposure].includes(materialScience[first][exposure]))
        assert.ok(result[exposure].includes(materialScience[second][exposure]))
      }
    }
  }
})

test('blend ratio endpoints exclude absent component mechanisms and hazards', () => {
  const noWool = blendObservation(['wool', 'polyester'], 0)
  assert.equal(noWool.water, `Polyester (100%): ${materialScience.polyester.water}`)
  assert.doesNotMatch(noWool.note, /scale-felting/)
  const noSpandex = blendObservation(['nylon', 'spandex'], 100)
  assert.equal(noSpandex.heat, `Nylon (100%): ${materialScience.nylon.heat}`)
  assert.doesNotMatch(noSpandex.note, /elastane fraction/)
  assert.match(blendObservation(['nylon', 'spandex'], 98).note, /small elastane fraction/)
  assert.match(blendObservation(['wool', 'nylon'], 5).note, /scale-felting/)
})

test('same materials, denim, leather, and faux fur keep their scientific distinctions', () => {
  assert.match(blendObservation(['cotton', 'cotton'], 25).note, /same material/)
  assert.match(blendObservation(['denim', 'cotton'], 50).note, /construction.*not a distinct fiber/)
  assert.match(blendObservation(['leather', 'silk'], 50).note, /assembly, not a fiber blend/)
  assert.match(blendObservation(['faux-fur', 'nylon'], 50).note, /pile and backing/)
})
