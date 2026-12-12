import { api } from '@/api/client'

export type RuleCollection = 'culture' | 'customs' | 'local-rules'
export type BackendRuleType = 'Custom' | 'Photography' | 'DressCode' | 'Religious' | 'RestrictedArea' | 'LocalLaw' | 'Behavior' | 'Safety'
export type BackendScopeType = 'Country' | 'City' | 'Destination'
export interface LiveLocalRule {
  id: string; kind: string; type: BackendRuleType; scopeType: BackendScopeType; scopeId: string; isOfficial: boolean
  source: string; lastReviewedAt: string; translations: Array<{languageCode: string; title: string; content: string}>
}
export interface LiveRuleCreate { type: BackendRuleType; scopeType: BackendScopeType; scopeId: string; isOfficial: boolean; source: string | null; languageCode: string; title: string; content: string }
export interface LiveRuleUpdate { type: BackendRuleType; isOfficial: boolean; source: string | null }
interface Page<T> { items: T[]; page: number; pageSize: number; totalCount: number }
const kinds: RuleCollection[] = ['culture', 'customs', 'local-rules']
export const cultureRulesLiveApi = {
  list: async () => {
    const pages = await Promise.all(kinds.map((kind) => api.get<Page<LiveLocalRule>>(`/admin/${kind}`, { params: { page: 1, pageSize: 100 } })))
    return pages.flatMap((response) => response.data.items)
  },
  create: async (kind: RuleCollection, input: LiveRuleCreate) => (await api.post<string>(`/admin/${kind}`, input)).data,
  update: async (kind: RuleCollection, id: string, input: LiveRuleUpdate) => { await api.put(`/admin/${kind}/${id}`, input) },
  setTranslation: async (kind: RuleCollection, id: string, languageCode: string, title: string, content: string) => { await api.put(`/admin/${kind}/${id}/translations/${encodeURIComponent(languageCode)}`, { title, content }) },
  removeTranslation: async (kind: RuleCollection, id: string, languageCode: string) => { await api.delete(`/admin/${kind}/${id}/translations/${encodeURIComponent(languageCode)}`) },
  reviewed: async (kind: RuleCollection, id: string) => { await api.post(`/admin/${kind}/${id}/review`) },
  remove: async (kind: RuleCollection, id: string) => { await api.delete(`/admin/${kind}/${id}`) },
}
export const ruleCollectionFor = (kind: string): RuleCollection => kind.toLowerCase() === 'customs' ? 'customs' : kind.toLowerCase() === 'localrules' || kind.toLowerCase() === 'local-rules' ? 'local-rules' : 'culture'
