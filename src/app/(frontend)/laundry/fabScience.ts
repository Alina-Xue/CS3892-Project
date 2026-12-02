import { benchObservation, chemistry, dyeObservation, materialScience, wettingObservation, type ChemistryId, type DyeSystem } from './chemistry'

export type ExperimentKind = 'water' | 'felting' | 'stretch' | 'heat' | 'dye'

export type BlendPropertyKey = 'absorbency' | 'stretch' | 'heat' | 'shrink' | 'bleed' | 'drying'
type RatedProperties = Record<BlendPropertyKey, { value: number }>
export const propertyCategory = (value: number) => value <= 2 ? 'Low' : value >= 4 ? 'High' : 'Moderate'

export function blendPropertyPredictions(first: ChemistryId, second: ChemistryId, firstPercent: number, a: RatedProperties, b: RatedProperties): Record<BlendPropertyKey, string> {
  const percent = Math.max(0, Math.min(100, firstPercent))
  const keys: BlendPropertyKey[] = ['absorbency', 'stretch', 'heat', 'shrink', 'bleed', 'drying']
  const result = {} as Record<BlendPropertyKey, string>
  for (const key of keys) {
    if (percent === 100 || first === second) result[key] = propertyCategory(a[key].value)
    else if (percent === 0) result[key] = propertyCategory(b[key].value)
    else if (key === 'bleed') result[key] = 'Dye-dependent'
    else if (key === 'heat' || key === 'shrink') result[key] = propertyCategory(Math.max(a[key].value, b[key].value))
    else if (key === 'stretch' && (first === 'spandex' || second === 'spandex')) {
      const elastane = first === 'spandex' ? percent : 100 - percent
      result[key] = elastane >= 2 ? 'High' : 'Moderate'
    } else if (percent >= 75) result[key] = propertyCategory(a[key].value)
    else if (percent <= 25) result[key] = propertyCategory(b[key].value)
    else result[key] = propertyCategory(a[key].value) === propertyCategory(b[key].value) ? propertyCategory(a[key].value) : 'Moderate'
  }
  return result
}

export function waterPredictionFeedback(id: ChemistryId, choice: string) {
  const expected = ['cotton', 'linen', 'denim', 'silk'].includes(id) ? 'It wets readily'
    : ['polyester', 'spandex'].includes(id) ? 'It mostly beads' : 'It depends on the surface'
  return {
    correct: choice === expected,
    title: choice === expected ? 'Exactly! You’ve got it.' : 'So close! Here’s the connection.',
    explanation: `In this simplified, unfinished-swatch model, the best match for ${chemistry[id].name.toLowerCase()} is “${expected.toLowerCase()}.” ${wettingObservation(id, false)} Real wetting also depends on construction and surface condition; low fiber absorption does not guarantee beading.`,
  }
}

export function washTogetherFeedback(ids: readonly ChemistryId[], choice: string) {
  const delicate = ids.filter(id => ['wool', 'silk', 'leather'].includes(id))
  const names = [...new Set(delicate)].map(id => chemistry[id].name).join(' and ')
  if (choice === 'Separate and check labels') return {
    correct: true, title: 'Good call! Check first, then decide.',
    explanation: 'Separating while you check the actual labels is a safe decision. Compare wash method, temperature, drying instructions, and colors before combining garments. Matching fibers alone cannot confirm compatibility.',
  }
  if (choice === 'Cold · gentle · air dry') return delicate.length ? {
    correct: false, title: 'Maybe not! Gentle isn’t safe for every fabric.',
    explanation: `${names} needs more than a low temperature. ${ids.includes('leather') ? 'Leather generally needs specialist care, not a machine wash. ' : ''}${ids.includes('wool') ? 'Wool can felt under moisture and agitation and usually needs supported flat drying. ' : ''}${ids.includes('silk') ? 'Silk may need hand washing or professional cleaning; a gentle machine cycle is not automatically suitable. ' : ''}Separate and check both labels before choosing a shared routine.`,
  } : {
    correct: true, title: 'Nice thinking! That’s a gentler starting point.',
    explanation: 'For these everyday-fabric models, cold water, gentle movement, and air drying reduce heat and friction risks. This is conditional—not a guarantee: both care labels must allow machine washing, colors must be compatible, and dark or new denim may need a separate load.',
  }
  return {
    correct: false, title: 'Maybe not! That routine adds avoidable risks.',
    explanation: `Hot water, heavy agitation, and high dryer heat are not a safe default for ${[...new Set(ids)].map(id => chemistry[id].name.toLowerCase()).join(' and ')}. They may increase shrinkage, dye release, surface wear, or heat damage. Some cotton or linen labels allow hotter care, but that does not make this whole routine suitable for both garments.`,
  }
}
export type LabConditions = {
  heat: number
  moisture: boolean
  agitation: number
  force: number
  repellent: boolean
  washes: number
  detergent: boolean
}

export const experiments: { id: ExperimentKind; title: string; summary: string; question: string; choices: string[] }[] = [
  { id: 'water', title: 'Water absorption', summary: 'One drop. Two fabrics. Different responses.', question: 'How will the same drop behave on these samples?', choices: ['Both will bead', 'Both will wet readily', 'They will respond differently'] },
  { id: 'felting', title: 'Agitation & felting', summary: 'Find out what makes wool fibers interlock.', question: 'Will these conditions encourage wool to felt?', choices: ['Scales will mostly stay separate', 'Scales may interlock'] },
  { id: 'stretch', title: 'Stretch & recovery', summary: 'Pull a sample, release it, and watch its recovery.', question: 'What will happen after you release the sample?', choices: ['Mostly returns to shape', 'May hold some deformation'] },
  { id: 'heat', title: 'Heat response', summary: 'Separate shrinkage from softening and damage.', question: 'How might this sample respond to heat?', choices: ['Little visible change', 'May change size or shape', 'Fiber damage is a concern'] },
  { id: 'dye', title: 'Dye & wash', summary: 'Investigate color loss—not just fabric damage.', question: 'What do you expect from these wash conditions?', choices: ['Relatively little color release', 'More fading or transfer risk'] },
]

export function stretchResponse(id: ChemistryId, force: number) {
  const extension = Math.round(force * (id === 'spandex' ? 0.9 : id === 'wool' || id === 'nylon' ? 0.38 : id === 'polyester' ? 0.25 : 0.12))
  const residual = Math.round(extension * (id === 'spandex' ? 0.03 : id === 'wool' || id === 'nylon' ? 0.12 : 0.35))
  return { extension, residual, explanation: id === 'spandex'
    ? 'Flexible soft segments extend while hard domains help anchor the network. On release, the chains tend to recoil. Real clothing normally uses a small elastane fraction, not a pure spandex fabric.'
    : id === 'wool'
      ? 'Wool’s crimp and elastic protein structure allow some extension and recovery. Wet fibers and excessive force can still leave a garment distorted.'
      : id === 'nylon' || id === 'polyester'
        ? 'Manufactured filaments can extend and recover to a degree, but knit loops and added elastane often account for much of a garment’s stretch.'
        : 'These fibers have limited intrinsic stretch. Knit loops can open under force, and a cotton-rich fabric with elastane behaves differently from a plain woven sample.' }
}

export function experimentObservation(kind: ExperimentKind, id: ChemistryId, conditions: LabConditions, other: ChemistryId = 'polyester') {
  if (kind === 'water') return {
    title: conditions.repellent ? 'The finish changes the first contact.' : 'Surface wetting is only part of the story.',
    observation: `${chemistry[id].name}: ${wettingObservation(id, conditions.repellent)} ${chemistry[other].name}: ${wettingObservation(other, conditions.repellent)}`,
    science: 'Equal-volume drops illustrate relative wetting, not measured absorption times. A drop can travel through spaces between yarns even when the fiber itself absorbs little water.',
  }
  if (kind === 'felting') {
    const felting = conditions.moisture && conditions.agitation > 40
    return {
      title: felting ? 'The scales can interlock.' : 'Less opportunity for scale interlocking.',
      observation: benchObservation('wool', { heat: conditions.heat, water: conditions.moisture ? 80 : 0, agitation: conditions.agitation }),
      science: 'Wool’s directional surface scales, moisture, and mechanical movement can cause irreversible felting. Warmth can promote the process, but it is not a universal temperature switch; time, pH, and shrink-resistant treatments matter.',
    }
  }
  if (kind === 'stretch') return {
    title: conditions.force === 0 ? 'No force, no extension.' : id === 'spandex' ? 'Extension is not the same as lasting stretch.' : 'Watch what happens after release.',
    observation: conditions.force === 0 ? 'The sample stays at its original length.' : stretchResponse(id, conditions.force).explanation,
    science: 'This schematic holds construction constant to illustrate fiber differences. Its movement is not measured elongation. Yarn, knit structure, finishes, and previous damage all affect real recovery.',
  }
  if (kind === 'heat') return {
    title: conditions.heat < 35 ? 'Lower heat means less thermal stress.' : chemistry[id].family === 'cellulose' ? 'Shrinkage is not melting.' : ['polyester', 'nylon', 'spandex'].includes(id) ? 'High heat can change the polymer.' : 'Protein fibers need careful handling.',
    observation: benchObservation(id, { heat: conditions.heat, water: conditions.moisture ? 80 : 0, agitation: 0 }),
    science: 'The slider represents relative exposure, not a safe ironing or washing temperature. Relaxation shrinkage involves fabric dimensions; thermoplastic softening or melting changes the fiber itself. Protein fibers and cellulose can degrade or scorch rather than melt like thermoplastics.',
  }
  const system: DyeSystem = id === 'denim' ? 'Indigo' : ['polyester', 'spandex'].includes(id) ? 'Disperse' : ['wool', 'silk', 'nylon', 'leather'].includes(id) ? 'Acid' : 'Reactive'
  return {
    title: conditions.washes === 0 ? 'Start with an unwashed reference.' : 'Color loss and fiber damage are different.',
    observation: dyeObservation(system, conditions.washes, conditions.agitation > 50, conditions.heat > 60),
    science: `Illustrative dye system: ${system}; actual dyes and fixation vary. ${conditions.detergent ? 'Detergent can carry loose dye into wash liquor; chemistry and dose affect removal.' : 'Without detergent, water and rubbing may still dislodge loose dye or pigment.'} Repeated washing, temperature, and rubbing can increase exposure, but no universal fading rate applies.`,
  }
}

export function blendGuidance(first: ChemistryId, second: ChemistryId, percent: number) {
  const present = [percent > 0 ? first : null, percent < 100 ? second : null].filter((id): id is ChemistryId => id !== null)
  if (present.length === 1) return `This endpoint contains only ${chemistry[present[0]].name.toLowerCase()}. The absent fiber contributes no properties.`
  if (first === second) return 'These are the same fiber: changing the ratio does not create a new blend.'
  const has = (id: ChemistryId) => present.includes(id)
  if (has('spandex')) return 'Elastane can add stretch and recovery even at a small fraction. A small addition can have a large effect, so stretch is not a simple average. Cotton-rich and nylon-rich stretch fabrics still have different moisture behavior.'
  if (has('wool') && has('nylon')) return 'Nylon can improve abrasion resistance in wool socks. Wool supplies warmth and moisture buffering; the wool component can still felt. Follow the care label for the whole garment.'
  if (has('cotton') && has('polyester')) return `${percent === 50 ? 'Equal parts balance' : (first === 'cotton' ? percent : 100 - percent) > 50 ? 'A cotton-rich blend favors' : 'A polyester-rich blend favors'} the two fibers differently: cotton supports moisture sorption; polyester can speed drying and improve wrinkle resistance compared with pure cotton. Yarn and finishing determine the real balance.`
  return `Combining ${chemistry[first].name.toLowerCase()} and ${chemistry[second].name.toLowerCase()} can balance their qualities, but one sensitive component may still set the care limits. ${materialScience[present[0]].reversibility}`
}
