import type { Blueprint, Budget, Pace, Step } from './assistantTypes'

export const INTERESTS = ['history', 'ancientTemples', 'nileCruise', 'localFood', 'photography', 'adventure'] as const
export const PACES: readonly Pace[] = ['relaxed', 'fast']
export const TRANSIT = ['privateDriver', 'sleeperTrain', 'felucca'] as const
export const BUDGETS: readonly Budget[] = ['budget', 'moderate', 'premium']

export type ChipGroupId = 'interests' | 'pace' | 'transit' | 'budget'

export interface ChipGroup {
  id: ChipGroupId
  options: readonly string[]
  multiple: boolean
}

const groups: Record<ChipGroupId, ChipGroup> = {
  interests: { id: 'interests', options: INTERESTS, multiple: true },
  pace: { id: 'pace', options: PACES, multiple: false },
  transit: { id: 'transit', options: TRANSIT, multiple: true },
  budget: { id: 'budget', options: BUDGETS, multiple: false },
}

/** The chip groups drawn under the question of each step. Steps that are answered by typing have none. */
export const stepGroups: Record<Step, ChipGroup[]> = {
  destination: [],
  days: [],
  interests: [groups.interests],
  style: [groups.pace, groups.transit],
  budget: [groups.budget],
  done: [],
}

export const emptyBlueprint: Blueprint = { destination: '', days: null, interests: [], pace: null, transit: [], budget: null, notes: [] }

export function nextStep(blueprint: Blueprint): Step {
  if (!blueprint.destination) return 'destination'
  if (!blueprint.days) return 'days'
  if (blueprint.interests.length === 0) return 'interests'
  if (!blueprint.pace || blueprint.transit.length === 0) return 'style'
  if (!blueprint.budget) return 'budget'
  return 'done'
}

export const isComplete = (blueprint: Blueprint) => nextStep(blueprint) === 'done'

/** True when the chips of this step have enough choices to move on */
export function isStepReady(step: Step, blueprint: Blueprint) {
  if (step === 'interests') return blueprint.interests.length > 0
  if (step === 'style') return Boolean(blueprint.pace) && blueprint.transit.length > 0
  if (step === 'budget') return Boolean(blueprint.budget)
  return false
}

export function toggleChip(blueprint: Blueprint, group: ChipGroupId, value: string): Blueprint {
  const toggle = (list: string[]) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  if (group === 'interests') return { ...blueprint, interests: toggle(blueprint.interests) }
  if (group === 'transit') return { ...blueprint, transit: toggle(blueprint.transit) }
  if (group === 'pace') {
    const pace = PACES.find((item) => item === value) ?? null
    return { ...blueprint, pace: blueprint.pace === pace ? null : pace }
  }
  const budget = BUDGETS.find((item) => item === value) ?? null
  return { ...blueprint, budget: blueprint.budget === budget ? null : budget }
}

/** Selected values of a group, to draw the checked chips */
export function selectedOf(blueprint: Blueprint, group: ChipGroupId): string[] {
  if (group === 'interests') return blueprint.interests
  if (group === 'transit') return blueprint.transit
  const single = group === 'pace' ? blueprint.pace : blueprint.budget
  return single ? [single] : []
}

/** Reads a number of days from text such as "3 days" or "٣ أيام" */
export function parseDays(text: string): number | null {
  const western = text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
  const value = Number(/\d+/.exec(western)?.[0])
  return Number.isInteger(value) && value >= 1 && value <= 30 ? value : null
}
