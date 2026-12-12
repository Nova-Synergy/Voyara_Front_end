import { useQuery } from '@tanstack/react-query'
import { getAiMetrics } from '../api/ai'

export const useAiMetrics = () => useQuery({ queryKey: ['admin', 'ai', 'metrics'], queryFn: getAiMetrics })
