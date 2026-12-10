import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cultureRulesApi, type CultureRuleInput, type RuleStatus } from '../api/cultureRules'

const KEY = ['admin', 'culture-rules'] as const

export const useCultureRules = () => useQuery({ queryKey: KEY, queryFn: cultureRulesApi.list })

function useRuleMutation<V>(fn: (v: V) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) })
}

export const useSaveRule = () => useRuleMutation((v: { id?: string; input: CultureRuleInput }) => (v.id ? cultureRulesApi.update(v.id, v.input) : cultureRulesApi.create(v.input)))
export const useSetRuleStatus = () => useRuleMutation((v: { id: string; status: RuleStatus }) => cultureRulesApi.setStatus(v.id, v.status))
export const useMarkRuleReviewed = () => useRuleMutation((id: string) => cultureRulesApi.markReviewed(id))
