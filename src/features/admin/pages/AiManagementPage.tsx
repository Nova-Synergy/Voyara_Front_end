import { useTranslation } from 'react-i18next'
import { PageHeader, StatCard } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { formatNumber } from '@/lib/format'
import { useAiMetrics } from '../hooks/useAi'

export function AiManagementPage() {
  const { t } = useTranslation()
  const metrics = useAiMetrics()
  const data = metrics.data
  return <div className="admin-page">
    <PageHeader eyebrow={t('adminAi.eyebrow')} title={t('adminAi.title')} subtitle={t('adminAi.subtitle')} />
    <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">Only persisted aggregate conversation and token totals are available. The backend does not store latency, AI errors, user-level activity, or configuration telemetry.</p>
    {metrics.isPending && <p role="status" className="rounded-lg bg-surface-container-lowest p-4 text-sm text-muted">Loading usage totals…</p>}
    {metrics.isError && <p role="alert" className="rounded-lg bg-danger/10 p-4 text-sm text-danger">{getErrorMessage(metrics.error, t('common.error'))}</p>}
    {data && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon="chat" label="Conversations" value={formatNumber(data.totalConversations)} />
      <StatCard icon="forum" label="Active conversations" value={formatNumber(data.activeConversations)} />
      <StatCard icon="today" label="Started today (UTC)" value={formatNumber(data.conversationsStartedToday)} />
      <StatCard icon="data_usage" label="Messages · recorded tokens" value={`${formatNumber(data.totalMessages)} · ${formatNumber(data.tokensRecorded)}`} />
    </div>}
    {data && data.totalConversations === 0 && <p className="mt-4 rounded-lg border border-border bg-surface-container-lowest p-4 text-sm text-muted">No assistant conversations have been recorded.</p>}
  </div>
}
