import { actionLabels, conditionLabels, type ActionValue, type ConditionField, type LogicRule } from './laundryLogic'

export type ScratchRule = LogicRule & { hasThen: boolean }
export type PaletteBlock = 'IF' | 'THEN' | `condition:${ConditionField}` | `action:${ActionValue}`

export function isPaletteBlock(value: string): value is PaletteBlock {
  if (value === 'IF' || value === 'THEN') return true
  const [category, key] = value.split(':')
  return category === 'condition' ? Object.hasOwn(conditionLabels, key) : category === 'action' && Object.hasOwn(actionLabels, key)
}

export function newScratchRule(id: string): ScratchRule {
  return { id, name: 'Laundry rule', enabled: true, join: 'AND', conditions: [], actions: [], elseActions: [], hasThen: false }
}

export function addScratchBlock(rule: ScratchRule, block: PaletteBlock): ScratchRule {
  if (block === 'THEN') return { ...rule, hasThen: true }
  if (block.startsWith('condition:')) {
    const condition = block.slice(10) as ConditionField
    return rule.conditions.includes(condition) ? rule : { ...rule, conditions: [...rule.conditions, condition] }
  }
  if (block.startsWith('action:') && rule.hasThen) {
    const action = block.slice(7) as ActionValue
    return rule.actions.includes(action) ? rule : { ...rule, actions: [...rule.actions, action] }
  }
  return rule
}

export function scratchRuleComplete(rule: ScratchRule) {
  return rule.conditions.length > 0 && rule.hasThen && rule.actions.length > 0
}
