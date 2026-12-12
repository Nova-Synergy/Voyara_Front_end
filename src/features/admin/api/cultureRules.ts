import { api } from '@/api/client'
import { UserFacingError } from '@/api/errors'
import { getDestinations } from '@/features/destinations/api/destinations'
import { USE_MOCKS, mockResponse as delay } from '@/lib/mock'
import { cityIdOf, cityNameOf, citySlugByName, citySlugOf, loadCities, type AdminCity } from './geo'

export const RULE_CATEGORIES = ['photography', 'dressCode', 'religious', 'legal', 'behavioral'] as const
export const RULE_SCOPES = ['country', 'city', 'specific'] as const
export const RULE_STATUSES = ['active', 'draft', 'archived'] as const
export type RuleCategory = (typeof RULE_CATEGORIES)[number]
export type RuleScope = (typeof RULE_SCOPES)[number]
export type RuleStatus = (typeof RULE_STATUSES)[number]

export const SCOPE_TARGETS: Record<RuleScope, string[]> = {
  country: ['Egypt-wide'],
  city: ['Cairo', 'Luxor', 'Aswan', 'Alexandria', 'Red Sea & South Sinai'],
  specific: ['Valley of the Kings', 'Karnak Temple', 'Giza Plateau', 'Abu Simbel', 'Khan el-Khalili'],
}

export interface CultureRule {
  id: string
  title: string
  reference: string
  category: RuleCategory
  scope: RuleScope
  scopeTarget: string
  lastReviewed: string
  authority: string
  fullText: string
  source: string
  touristSummary: string
  status: RuleStatus
}

export type CultureRuleInput = Omit<CultureRule, 'id'>

type BackendRuleKind = 'culture' | 'customs' | 'local-rules'

/** RuleType and ScopeType in declaration order (Voyara.Domain.Enums); the API sends numbers unless a string converter is registered. */
const RULE_TYPE_NAMES = ['Custom', 'Photography', 'DressCode', 'Religious', 'RestrictedArea', 'LocalLaw', 'Behavior', 'Safety'] as const
const SCOPE_TYPE_NAMES = ['Country', 'City', 'Destination'] as const

/** The API has no category, status or tourist summary, so a rule type stands in for the category. */
const CATEGORY_BY_TYPE: Record<string, RuleCategory> = { Photography: 'photography', DressCode: 'dressCode', Religious: 'religious', LocalLaw: 'legal', RestrictedArea: 'legal', Safety: 'legal', Behavior: 'behavioral', Custom: 'behavioral' }
const TYPE_BY_CATEGORY: Record<RuleCategory, number> = { photography: 1, dressCode: 2, religious: 3, legal: 5, behavioral: 6 }
/** Which of the three API collections holds each category (RuleKinds.TypesOf on the server). */
const KIND_BY_CATEGORY: Record<RuleCategory, BackendRuleKind> = { photography: 'local-rules', dressCode: 'customs', religious: 'culture', legal: 'local-rules', behavioral: 'culture' }

/** LocalRuleResponse from GET /admin/{kind}. */
interface LocalRuleResponse {
  id: string
  type: number | string
  scopeType: number | string
  scopeId: string
  isOfficial: boolean
  source: string
  lastReviewedAt: string
  translations: Array<{ languageCode: string; title: string; content: string }>
}

interface BackendPage<T> {
  items: T[]
  totalCount: number
  pageSize: number
}

const enumName = (value: number | string, names: readonly string[]): string => (typeof value === 'number' ? (names[value] ?? '') : value)

/** Where each rule was found, so edits and deletes use the right collection and keep the original rule type. */
const kindById = new Map<string, BackendRuleKind>()
const typeById = new Map<string, number>()

async function fetchKind(kind: BackendRuleKind): Promise<LocalRuleResponse[]> {
  const rows: LocalRuleResponse[] = []
  for (let page = 1; ; page++) {
    const { data } = await api.get<BackendPage<LocalRuleResponse>>(`/admin/${kind}`, { params: { page, pageSize: 100 } })
    data.items.forEach((row) => kindById.set(row.id, kind))
    rows.push(...data.items)
    if (data.items.length === 0 || page * data.pageSize >= data.totalCount) return rows
  }
}

function toCultureRule(rule: LocalRuleResponse, cities: AdminCity[]): CultureRule {
  const typeName = enumName(rule.type, RULE_TYPE_NAMES)
  const scopeName = enumName(rule.scopeType, SCOPE_TYPE_NAMES)
  const text = rule.translations.find((translation) => translation.languageCode.toLowerCase().startsWith('en')) ?? rule.translations[0]
  typeById.set(rule.id, Math.max(0, RULE_TYPE_NAMES.indexOf(typeName as (typeof RULE_TYPE_NAMES)[number])))
  let scope: RuleScope = 'specific'
  let scopeTarget = `Destination ${rule.scopeId.slice(0, 8)}`
  if (scopeName === 'Country') {
    const egyptId = cities.find((city) => citySlugOf(city) === 'cairo')?.countryId
    scope = 'country'
    scopeTarget = String(egyptId) === rule.scopeId ? 'Egypt-wide' : `Country ${rule.scopeId}`
  } else if (scopeName === 'City') {
    const city = cities.find((item) => item.id.toLowerCase() === rule.scopeId.toLowerCase())
    const slug = city ? citySlugOf(city) : null
    scope = 'city'
    scopeTarget = slug ? cityNameOf(slug) : `City ${rule.scopeId.slice(0, 8)}`
  }
  return {
    id: rule.id,
    title: text?.title ?? '',
    reference: rule.id.slice(0, 8).toUpperCase(),
    category: CATEGORY_BY_TYPE[typeName] ?? 'behavioral',
    scope,
    scopeTarget,
    lastReviewed: rule.lastReviewedAt.slice(0, 10),
    authority: rule.source,
    fullText: text?.content ?? '',
    source: rule.source,
    touristSummary: (text?.content ?? '').slice(0, 220),
    // The API has no draft or archived state: a rule that is listed is live
    status: 'active',
  }
}

/** Turns the scope chosen in the form into the scope type and id the API expects. */
async function resolveScope(input: CultureRuleInput, cities: AdminCity[]): Promise<{ scopeType: number; scopeId: string }> {
  if (input.scope === 'country') {
    const egyptId = cities.find((city) => citySlugOf(city) === 'cairo')?.countryId
    if (egyptId === undefined) throw new UserFacingError('Egypt could not be found in the database, so a country-wide rule cannot be created.')
    return { scopeType: 0, scopeId: String(egyptId) }
  }
  if (input.scope === 'city') {
    const slug = citySlugByName(input.scopeTarget)
    const cityId = slug ? cityIdOf(cities, slug) : undefined
    if (!cityId) throw new UserFacingError(`${input.scopeTarget} is not registered in the database yet, so a rule cannot be scoped to it.`)
    return { scopeType: 1, scopeId: cityId }
  }
  const found = await getDestinations({ searchTerm: input.scopeTarget, pageSize: 1 })
  const destinationId = found.items[0]?.id
  if (!destinationId) throw new UserFacingError(`No destination named "${input.scopeTarget}" was found, so a rule cannot be scoped to it.`)
  return { scopeType: 2, scopeId: destinationId }
}

const sourceOf = (input: CultureRuleInput) => (input.authority.trim() || input.source.trim())

function kindOfRule(id: string): BackendRuleKind {
  const kind = kindById.get(id)
  if (!kind) throw new UserFacingError('This rule is no longer in the list. Reload the page and try again.')
  return kind
}

/**
 * Matches AdminCultureRulesController (/admin/culture, /admin/customs and /admin/local-rules). The API has no reference
 * number, status, authority or traveler summary: the authority is the rule's source, "archive" deletes the rule
 * (soft delete) and every listed rule is live.
 */
const real = {
  list: async (): Promise<CultureRule[]> => {
    const [cities, culture, customs, localRules] = await Promise.all([loadCities(), fetchKind('culture'), fetchKind('customs'), fetchKind('local-rules')])
    return [...culture, ...customs, ...localRules].map((rule) => toCultureRule(rule, cities))
  },
  create: async (input: CultureRuleInput): Promise<CultureRule> => {
    const cities = await loadCities()
    const { scopeType, scopeId } = await resolveScope(input, cities)
    const kind = KIND_BY_CATEGORY[input.category]
    const source = sourceOf(input)
    const { data } = await api.post<string | { id: string }>(`/admin/${kind}`, {
      type: TYPE_BY_CATEGORY[input.category],
      scopeType,
      scopeId,
      isOfficial: source !== '',
      source: source || null,
      languageCode: 'en',
      title: input.title.trim(),
      content: input.fullText.trim(),
    })
    const id = typeof data === 'string' ? data : data.id
    kindById.set(id, kind)
    typeById.set(id, TYPE_BY_CATEGORY[input.category])
    return { ...input, id, status: 'active' }
  },
  update: async (id: string, input: CultureRuleInput): Promise<CultureRule> => {
    const kind = kindOfRule(id)
    if (KIND_BY_CATEGORY[input.category] !== kind) {
      throw new UserFacingError('A rule cannot move between culture, customs and local rules. Create a new rule in the other category instead.')
    }
    // Keep the exact rule type when the category was not changed ("legal" covers three types)
    const original = typeById.get(id)
    const type = original !== undefined && CATEGORY_BY_TYPE[RULE_TYPE_NAMES[original]] === input.category ? original : TYPE_BY_CATEGORY[input.category]
    const source = sourceOf(input)
    await api.put(`/admin/${kind}/${id}`, { type, isOfficial: source !== '', source: source || null })
    await api.put(`/admin/${kind}/${id}/translations/en`, { title: input.title.trim(), content: input.fullText.trim() })
    typeById.set(id, type)
    return { ...input, id, status: 'active' }
  },
  setStatus: async (id: string, status: RuleStatus): Promise<void> => {
    if (status !== 'archived') throw new UserFacingError('Rules have no draft state in the API. A rule is live until it is archived (deleted).')
    await api.delete(`/admin/${kindOfRule(id)}/${id}`)
  },
  markReviewed: (id: string) => api.post(`/admin/${kindOfRule(id)}/${id}/review`).then(() => undefined),
}

const rule = (n: number, title: string, reference: string, category: RuleCategory, scope: RuleScope, scopeTarget: string, lastReviewed: string, authority: string, touristSummary: string, fullText: string): CultureRule => ({
  id: `CR-${n}`, title, reference, category, scope, scopeTarget, lastReviewed, authority, fullText, source: authority, touristSummary, status: 'active',
})

let mockRules: CultureRule[] = [
  rule(1, 'Personal Photography in Public Spaces', 'EGY-DEC-2022-272', 'photography', 'country', 'Egypt-wide', '2026-10-14', 'Ministry of Tourism Decree #272', 'Personal handheld phone/camera photography is free and permitted everywhere outdoors. No flash in painted tombs.', 'Foreign and domestic tourists are permitted to take non-commercial photos and videos using mobile phones and personal handheld cameras freely in all public areas and open-air archaeological sites without payment or prior permit. Flash photography inside sealed royal tomb chambers remains strictly forbidden to preserve wall pigment.'),
  rule(2, 'Drone / UAV Flight Prohibition', 'MOD-CIV-L28', 'legal', 'country', 'Egypt-wide', '2026-09-20', 'Civil Aviation Law #28', 'Flying drones is prohibited without a military and civil aviation permit. Devices may be confiscated at the airport.', 'Import and operation of unmanned aerial vehicles requires prior authorization from the Ministry of Defense and the Civil Aviation Authority.'),
  rule(3, 'Mosque & Holy Sites Modesty Guidelines', 'AWQAF-REG-CAI-09', 'religious', 'city', 'Cairo', '2026-08-12', 'Ministry of Awqaf', 'Cover shoulders and knees, remove shoes before entering, women may be asked to cover their hair.', 'Visitors to active mosques must wear modest attire, remove footwear, and avoid visiting during prayer times unless invited.'),
  rule(4, 'Tripod & Commercial Lighting Inside Tombs', 'SCA-KV-TOMBS-04', 'photography', 'specific', 'Valley of the Kings', '2026-10-02', 'Supreme Council of Antiquities', 'Tripods and extra lighting are not allowed inside tombs without a commercial shooting permit.', 'Use of tripods, lighting rigs and gimbals inside the tombs of the Valley of the Kings requires a written permit issued by the SCA.'),
  rule(5, 'Alcohol Consumption & Public Decorum', 'EGY-PENAL-ART-378', 'behavioral', 'country', 'Egypt-wide', '2026-07-18', 'Penal Code Regulation', 'Alcohol is only served in licensed venues. Public intoxication is an offence.', 'Consumption of alcohol is permitted only within licensed hotels, restaurants and venues. Public drunkenness is subject to penalty.'),
  rule(6, 'Conservative Attire in Rural & Souk Areas', 'RTB-UXR-ASW-55', 'dressCode', 'city', 'Luxor', '2026-10-19', 'Regional Tourism Board', 'Light, loose clothing covering shoulders and knees is recommended in villages and souks.', 'Visitors are encouraged to dress conservatively in rural communities and traditional markets out of respect for local customs.'),
]
mockRules[5] = { ...mockRules[5], status: 'draft' }

const mock = {
  list: () => delay([...mockRules]),
  create: (input: CultureRuleInput) => { const r = { ...input, id: `CR-${Date.now()}` }; mockRules = [r, ...mockRules]; return delay(r) },
  update: (id: string, input: CultureRuleInput) => { const r = { ...input, id }; mockRules = mockRules.map((x) => (x.id === id ? r : x)); return delay(r) },
  setStatus: (id: string, status: RuleStatus) => { mockRules = mockRules.map((x) => (x.id === id ? { ...x, status } : x)); return delay(undefined) },
  markReviewed: (id: string) => { const today = new Date().toISOString().slice(0, 10); mockRules = mockRules.map((x) => (x.id === id ? { ...x, lastReviewed: today } : x)); return delay(undefined) },
}

export const cultureRulesApi = USE_MOCKS ? mock : real
