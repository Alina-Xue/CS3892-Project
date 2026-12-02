export type LogicMode = 'standard' | 'rules' | 'compare'
export type ConditionField = 'red' | 'white' | 'wool' | 'silk' | 'elastane' | 'delicate' | 'heavy' | 'newDye'
export type ActionValue = 'separate' | 'cold' | 'warm' | 'hot' | 'gentle' | 'normal' | 'heavy' | 'handWash' | 'spinLow' | 'spinMedium' | 'spinHigh' | 'noHeat' | 'lowHeat' | 'mediumHeat' | 'airDry' | 'tumbleDry' | 'highHeat' | 'warning'

export type LogicGarment = {
  id: string
  name: string
  detail: string
  color: 'red' | 'white' | 'dark' | 'light'
  fibers: string[]
  delicate?: boolean
  heavy?: boolean
  newDye?: boolean
  care: { water: 'cold' | 'warm'; cycle: 'gentle' | 'normal'; maxDryHeat: 'none' | 'low' | 'high' }
}

export type LogicRule = {
  id: string
  name: string
  enabled: boolean
  join: 'AND' | 'OR'
  conditions: ConditionField[]
  actions: ActionValue[]
  elseActions: ActionValue[]
}

export type LogicTrace = {
  ruleId: string
  name: string
  matched: boolean
  explanation: string
}

export type LogicResult = {
  water: string
  cycle: string
  drying: string
  separation: string
  warnings: string[]
  conflicts: string[]
  traces: LogicTrace[]
  outcomes: { garment: string; prediction: string }[]
}

export const conditionLabels: Record<ConditionField, string> = {
  red: 'load contains a red garment',
  white: 'load contains a white garment',
  wool: 'a garment contains wool',
  silk: 'a garment contains silk',
  elastane: 'a garment contains elastane',
  delicate: 'load includes a delicate item',
  heavy: 'load includes a heavy item',
  newDye: 'load includes a new or dye-risk item',
}

export const actionLabels: Record<ActionValue, string> = {
  separate: 'recommend separate loads',
  cold: 'choose cold water',
  warm: 'choose warm water',
  hot: 'choose hot water',
  gentle: 'choose a delicate cycle',
  normal: 'choose a normal cycle',
  heavy: 'choose a heavy cycle',
  handWash: 'choose a hand-wash cycle',
  spinLow: 'choose low spin',
  spinMedium: 'choose medium spin',
  spinHigh: 'choose high spin',
  noHeat: 'use no dryer heat',
  lowHeat: 'use low dryer heat',
  mediumHeat: 'use medium dryer heat',
  airDry: 'air dry',
  tumbleDry: 'use the dryer',
  highHeat: 'use high dryer heat',
  warning: 'show a care warning',
}

export const actionGroups: { label: string; actions: ActionValue[] }[] = [
  { label: 'Wash', actions: ['cold', 'warm', 'hot', 'normal', 'gentle', 'heavy', 'handWash', 'spinLow', 'spinMedium', 'spinHigh'] },
  { label: 'Dry', actions: ['tumbleDry', 'airDry', 'noHeat', 'lowHeat', 'mediumHeat', 'highHeat'] },
  { label: 'Other', actions: ['separate', 'warning'] },
]

export const sampleLogicGarments: LogicGarment[] = [
  { id: 'red-shirt', name: 'New red shirt', detail: 'Cotton · new dye', color: 'red', fibers: ['cotton'], newDye: true, care: { water: 'cold', cycle: 'normal', maxDryHeat: 'low' } },
  { id: 'white-socks', name: 'White socks', detail: 'Cotton · light color', color: 'white', fibers: ['cotton'], care: { water: 'warm', cycle: 'normal', maxDryHeat: 'high' } },
  { id: 'wool-sweater', name: 'Wool sweater', detail: 'Wool · delicate', color: 'light', fibers: ['wool'], delicate: true, care: { water: 'cold', cycle: 'gentle', maxDryHeat: 'none' } },
  { id: 'gym-leggings', name: 'Gym leggings', detail: 'Polyester + elastane', color: 'dark', fibers: ['polyester', 'elastane'], delicate: true, care: { water: 'cold', cycle: 'gentle', maxDryHeat: 'none' } },
  { id: 'denim-jeans', name: 'Dark denim jeans', detail: 'Heavy cotton · dye risk', color: 'dark', fibers: ['cotton'], heavy: true, newDye: true, care: { water: 'cold', cycle: 'normal', maxDryHeat: 'low' } },
  { id: 'silk-blouse', name: 'Silk blouse', detail: 'Silk · delicate', color: 'light', fibers: ['silk'], delicate: true, care: { water: 'cold', cycle: 'gentle', maxDryHeat: 'none' } },
]

export const starterRules: LogicRule[] = [
  {
    id: 'color-separation',
    name: 'Protect light colors',
    enabled: true,
    join: 'AND',
    conditions: ['red', 'white'],
    actions: ['separate', 'warning'],
    elseActions: [],
  },
  {
    id: 'gentle-fibers',
    name: 'Protect wool and silk',
    enabled: true,
    join: 'OR',
    conditions: ['wool', 'silk'],
    actions: ['cold', 'gentle', 'airDry'],
    elseActions: [],
  },
]

function conditionValue(field: ConditionField, load: LogicGarment[]) {
  if (field === 'red' || field === 'white') return load.some(item => item.color === field)
  if (field === 'wool' || field === 'silk' || field === 'elastane') return load.some(item => item.fibers.includes(field))
  if (field === 'delicate') return load.some(item => item.delicate)
  if (field === 'heavy') return load.some(item => item.heavy)
  return load.some(item => item.newDye)
}

function evaluateRule(rule: LogicRule, load: LogicGarment[]) {
  const checks = rule.conditions.map(field => ({ field, value: conditionValue(field, load) }))
  const matched = checks.length > 0 && (rule.join === 'AND' ? checks.every(check => check.value) : checks.some(check => check.value))
  const summary = checks.map(check => `${conditionLabels[check.field]}: ${check.value ? 'true' : 'false'}`).join(` ${rule.join} `)
  return { matched, summary }
}

function resolveActions(load: LogicGarment[], actions: ActionValue[], traces: LogicTrace[]): LogicResult {
  const warnings: string[] = []
  const conflicts: string[] = []
  const has = (action: ActionValue) => actions.includes(action)
  const needsCold = load.some(item => item.care.water === 'cold')
  const needsGentle = load.some(item => item.care.cycle === 'gentle')
  const forbidsHeat = load.some(item => item.care.maxDryHeat === 'none')

  if (has('cold') && has('warm')) conflicts.push('Your rules recommend both cold and warm water.')
  if (has('gentle') && has('normal')) conflicts.push('Your rules recommend both gentle and normal cycles.')
  if (has('highHeat') && (forbidsHeat || has('noHeat') || has('airDry'))) conflicts.push('High heat conflicts with another rule or a garment care-label limit.')

  if (has('warning')) warnings.push('A user rule asked the simulator to inspect this load carefully.')
  if (load.some(item => item.newDye) && load.some(item => item.color === 'white')) warnings.push('A new or dye-risk item may transfer color to white garments. Cold water reduces risk but does not guarantee safety.')
  if (load.some(item => item.heavy) && load.some(item => item.delicate)) warnings.push('Heavy garments can abrade delicate items during washing.')
  if (forbidsHeat && has('highHeat')) warnings.push('Care-label safety takes priority: high dryer heat was not applied.')

  const water = needsCold || has('cold') ? 'Cold water' : has('warm') ? 'Warm water' : 'Cold water · conservative default'
  const cycle = needsGentle || has('gentle') ? 'Gentle cycle' : has('normal') ? 'Normal cycle' : 'Gentle cycle · conservative default'
  const drying = forbidsHeat || has('airDry') ? 'Air dry' : has('noHeat') ? 'No heat' : has('highHeat') ? 'High heat' : 'Low heat'
  const unresolvedDyeRisk = load.some(item => item.newDye) && load.some(item => item.color === 'white')
  const separation = has('separate') ? 'Separate into compatible loads' : unresolvedDyeRisk ? 'Kept together by current rules · color-transfer risk remains' : 'May stay together with the settings shown'

  return {
    water,
    cycle,
    drying,
    separation,
    warnings,
    conflicts,
    traces,
    outcomes: load.map(item => ({
      garment: item.name,
      prediction: item.fibers.includes('wool')
        ? 'Gentle handling and flat air drying reduce felting and shape loss.'
        : item.fibers.includes('silk')
          ? 'Low agitation and no dryer heat protect sheen and structure.'
          : item.fibers.includes('elastane')
            ? 'Avoiding dryer heat helps preserve stretch recovery.'
            : item.newDye
              ? 'Cold water and separation reduce visible dye-transfer risk.'
              : 'The resolved settings stay within this garment’s known care limits.',
    })),
  }
}

export function runStandardLogic(load: LogicGarment[]): LogicResult {
  const actions: ActionValue[] = []
  if (load.some(item => item.care.water === 'cold')) actions.push('cold')
  if (load.some(item => item.care.cycle === 'gentle')) actions.push('gentle')
  if (load.some(item => item.care.maxDryHeat === 'none')) actions.push('airDry')
  if (load.some(item => item.newDye) && load.some(item => item.color === 'white')) actions.push('separate', 'warning')
  return resolveActions(load, actions, [])
}

export function collectRuleActions(load: LogicGarment[], rules: LogicRule[]) {
  const actions: ActionValue[] = []
  const traces: LogicTrace[] = []
  for (const rule of rules.filter(item => item.enabled)) {
    const evaluation = evaluateRule(rule, load)
    actions.push(...(evaluation.matched ? rule.actions : rule.elseActions))
    traces.push({
      ruleId: rule.id,
      name: rule.name,
      matched: evaluation.matched,
      explanation: `${evaluation.summary}. ${evaluation.matched ? 'THEN actions applied.' : rule.elseActions.length ? 'ELSE actions applied.' : 'No actions applied.'}`,
    })
  }
  return { actions, traces }
}

export function runCustomLogic(load: LogicGarment[], rules: LogicRule[]): LogicResult {
  const { actions, traces } = collectRuleActions(load, rules)
  return resolveActions(load, actions, traces)
}

export function ruleSentence(rule: LogicRule) {
  const conditions = rule.conditions.map(field => conditionLabels[field]).join(` ${rule.join} `) || 'choose a condition'
  const actions = rule.actions.map(action => actionLabels[action]).join(', ') || 'choose an action'
  const otherwise = rule.elseActions.length ? ` Otherwise, ${rule.elseActions.map(action => actionLabels[action]).join(', ')}.` : ''
  return `If ${conditions}, then ${actions}.${otherwise}`
}
