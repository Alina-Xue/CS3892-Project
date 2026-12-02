import { collectRuleActions, type ActionValue, type LogicGarment } from './laundryLogic'
import { scratchRuleComplete, type ScratchRule } from './scratchLogic'

export type AutomationGarment = {
  id: string; name: string; kind: string; fabric: string; color: string
  wash: string; dry: string; washes: number
}

type Setting = 'Temperature' | 'Cycle' | 'Spin' | 'dryerHeat' | 'dryMethod'
export const actionSettings: Partial<Record<ActionValue, { setting: Setting; value: string }>> = {
  cold: { setting: 'Temperature', value: 'Cold' },
  warm: { setting: 'Temperature', value: 'Warm' },
  hot: { setting: 'Temperature', value: 'Hot' },
  normal: { setting: 'Cycle', value: 'Normal' },
  gentle: { setting: 'Cycle', value: 'Delicate' },
  heavy: { setting: 'Cycle', value: 'Heavy' },
  handWash: { setting: 'Cycle', value: 'Hand wash' },
  spinLow: { setting: 'Spin', value: 'Low' },
  spinMedium: { setting: 'Spin', value: 'Medium' },
  spinHigh: { setting: 'Spin', value: 'High' },
  noHeat: { setting: 'dryerHeat', value: 'No heat' },
  lowHeat: { setting: 'dryerHeat', value: 'Low heat' },
  mediumHeat: { setting: 'dryerHeat', value: 'Medium heat' },
  highHeat: { setting: 'dryerHeat', value: 'High heat' },
  tumbleDry: { setting: 'dryMethod', value: 'dryer' },
  airDry: { setting: 'dryMethod', value: 'hang' },
}

export function automationProfile(garment: AutomationGarment, washCount = garment.washes): LogicGarment {
  const fiberNames = ['cotton', 'wool', 'silk', 'polyester', 'nylon', 'linen', 'elastane']
  const fabric = garment.fabric.toLowerCase().replace(/spandex/g, 'elastane')
  const delicate = /wool|silk|elastane/.test(fabric) || /gentle|delicate|hand wash/i.test(garment.wash)
  const dark = /black|navy|indigo|purple|burgundy|deep|dark/i.test(garment.color)
  const red = /red|burgundy|crimson|scarlet/i.test(garment.color)
  return {
    id: garment.id,
    name: garment.name,
    detail: garment.fabric,
    fibers: fiberNames.filter(fiber => fabric.includes(fiber)),
    color: red ? 'red' : /white|ivory|cream/i.test(garment.color) ? 'white' : dark ? 'dark' : 'light',
    delicate,
    heavy: /denim|towel|heavy/i.test(`${garment.fabric} ${garment.kind}`),
    newDye: (red || dark) && washCount === 0,
    care: {
      water: /cold|30/i.test(garment.wash) || !/warm|hot/i.test(garment.wash) ? 'cold' : 'warm',
      cycle: delicate ? 'gentle' : 'normal',
      maxDryHeat: /do not tumble|hang|flat|air dry|no heat/i.test(garment.dry) ? 'none' : /high|any heat/i.test(garment.dry) ? 'high' : 'low',
    },
  }
}

export function laundryAutomationPlan(load: AutomationGarment[], rules: ScratchRule[], washCounts?: number[]) {
  const valid = rules.length > 0 && rules.every(scratchRuleComplete)
  const profiles = load.map((garment, index) => automationProfile(garment, washCounts?.[index]))
  const { actions, traces } = collectRuleActions(profiles, valid ? rules.map((rule, index) => ({ ...rule, name: `Rule ${index + 1}` })) : [])
  const blockers: string[] = []
  const warnings: string[] = []
  const wash: Partial<Record<'Temperature' | 'Cycle' | 'Spin', string>> = {}
  const locks: Partial<Record<Setting, string>> = {}
  if (!valid) blockers.push('Complete each block stack with an IF condition, THEN, and an action.')
  if (load.length > 1 && actions.includes('separate')) blockers.push('Your blocks say to separate this load. Remove incompatible items from the basket before washing.')
  for (const setting of ['Temperature', 'Cycle', 'Spin', 'dryerHeat', 'dryMethod'] as Setting[]) {
    const values = [...new Set(actions.flatMap(action => actionSettings[action]?.setting === setting ? [actionSettings[action]!.value] : []))]
    if (values.length > 1) {
      blockers.push(`Your blocks conflict for ${setting}: ${values.join(' / ')}. Edit those blocks; this setting stays manual until resolved.`)
    } else if (values.length === 1) {
      locks[setting] = values[0]
      if (setting === 'Temperature' || setting === 'Cycle' || setting === 'Spin') wash[setting] = values[0]
    }
  }
  // Care feedback never chooses a different answer for the learner.
  if (actions.includes('warning')) warnings.push('A matched warning block asks you to check this load’s care labels.')
  if (profiles.some(item => item.newDye) && profiles.some(item => item.color === 'white')) warnings.push('Dye transfer is still possible when washing new colored garments with whites.')
  if (locks.dryerHeat && ['Medium heat', 'High heat'].includes(locks.dryerHeat) && profiles.some(item => item.care.maxDryHeat !== 'high')) warnings.push('Your heat block may conflict with a garment label. The block is unchanged; inspect the label before simulating.')
  if (locks.Temperature && locks.Temperature !== 'Cold' && profiles.some(item => item.care.water === 'cold')) warnings.push('Your temperature block may conflict with a garment label. The block is unchanged; inspect the label before simulating.')
  return {
    result: { warnings, traces },
    blockers,
    locks,
    wash,
    dryerHeat: locks.dryerHeat,
    dryMethod: locks.dryMethod as 'hang' | 'dryer' | undefined,
  }
}
