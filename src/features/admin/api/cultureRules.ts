import { api } from '@/api/client'
import { USE_MOCKS, mockResponse as delay } from '@/lib/mock'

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

/** Assumed backend contract: adjust here once the .NET endpoints are final. */
const real = {
  list: () => api.get<CultureRule[]>('/admin/culture-rules').then((r) => r.data),
  create: (input: CultureRuleInput) => api.post<CultureRule>('/admin/culture-rules', input).then((r) => r.data),
  update: (id: string, input: CultureRuleInput) => api.put<CultureRule>(`/admin/culture-rules/${id}`, input).then((r) => r.data),
  setStatus: (id: string, status: RuleStatus) => api.patch(`/admin/culture-rules/${id}/status`, { status }).then(() => undefined),
  markReviewed: (id: string) => api.post(`/admin/culture-rules/${id}/review`).then(() => undefined),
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
