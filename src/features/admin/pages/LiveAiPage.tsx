import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/api/client'
import { getErrorMessage } from '@/api/errors'
import { PageHeader, QueryBoundary, StatCard } from '@/components/admin/AdminUi'
import { formatNumber } from '@/lib/format'

/** AiMonitoringMetricsResponse from GET /admin/ai/metrics, the only admin AI endpoint the API has. */
interface LiveAiMetrics {
  totalConversations: number
  activeConversations: number
  conversationsStartedToday: number
  totalMessages: number
  tokensRecorded: number
}

export function LiveAiPage() {
  const { t } = useTranslation()
  const metrics = useQuery({
    queryKey: ['admin', 'ai', 'live-metrics'],
    queryFn: () => api.get<LiveAiMetrics>('/admin/ai/metrics').then((r) => r.data),
    refetchInterval: 30_000,
  })

  return (
    <div className="admin-page">
      <PageHeader eyebrow={t('adminAi.eyebrow')} title={t('adminAi.title')} subtitle="Aggregate usage of the assistant. Message content and identities are never shown." />
      {metrics.isError && <p className="sr-only">{getErrorMessage(metrics.error, t('common.error'))}</p>}
      <QueryBoundary query={metrics}>
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard icon="chat" label="Conversations" value={formatNumber(data.totalConversations)} />
            <StatCard icon="forum" label="Active" value={formatNumber(data.activeConversations)} />
            <StatCard icon="today" label="Started today" value={formatNumber(data.conversationsStartedToday)} />
            <StatCard icon="sms" label="Messages" value={formatNumber(data.totalMessages)} />
            <StatCard icon="token" label="Tokens recorded" value={formatNumber(data.tokensRecorded)} />
          </div>
        )}
      </QueryBoundary>
      <p className="mt-6 rounded-xl border border-border bg-sand p-4 text-sm text-muted">
        Conversation review, error logs, assistant configuration and cache flush are not available from the API yet.
      </p>
    </div>
  )
}
