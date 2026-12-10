import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { aiApi, type AiConfig } from '../api/ai'

const KEY = ['admin', 'ai'] as const

export const useAiMetrics = () => useQuery({ queryKey: [...KEY, 'metrics'], queryFn: aiApi.metrics, refetchInterval: 30_000 })
export const useAiConversations = (flaggedOnly: boolean) => useQuery({ queryKey: [...KEY, 'conversations', flaggedOnly], queryFn: () => aiApi.conversations(flaggedOnly) })
export const useAiErrors = () => useQuery({ queryKey: [...KEY, 'errors'], queryFn: aiApi.errors })
export const useAiConfig = () => useQuery({ queryKey: [...KEY, 'config'], queryFn: aiApi.config })

export function useSaveAiConfig() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: (config: AiConfig) => aiApi.saveConfig(config), onSuccess: () => queryClient.invalidateQueries({ queryKey: [...KEY, 'config'] }) })
}

export function useFlushAiCache() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: () => aiApi.flushCache(), onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) })
}
