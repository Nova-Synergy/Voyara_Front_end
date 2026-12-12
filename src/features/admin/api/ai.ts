import { api } from '@/api/client'

/** Metrics persisted by the backend. No latency, error, or user data is implied. */
export interface AiMetrics {
  totalConversations: number
  activeConversations: number
  conversationsStartedToday: number
  totalMessages: number
  tokensRecorded: number
}

export const getAiMetrics = async () => (await api.get<AiMetrics>('/admin/ai/metrics')).data
