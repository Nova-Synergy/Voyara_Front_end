import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Dialog, PageHeader, QueryBoundary, StatCard, TableCard, Tabs, tdClass, thClass } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { downloadFile } from '@/lib/download'
import { formatDate, formatNumber } from '@/lib/format'
import type { AiConversation, ErrorSeverity } from '../api/ai'
import { AiConfigForm } from '../components/AiConfigForm'
import { useAiConfig, useAiConversations, useAiErrors, useAiMetrics, useFlushAiCache, useSaveAiConfig } from '../hooks/useAi'

type Tab = 'conversations' | 'errors' | 'config'
const severityTone: Record<ErrorSeverity, 'gold' | 'brand' | 'danger'> = { low: 'brand', medium: 'gold', high: 'danger' }

export function AiManagementPage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('conversations')
  const [flaggedOnly, setFlaggedOnly] = useState(false)
  const [active, setActive] = useState<AiConversation | null>(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string>()
  const [flushed, setFlushed] = useState(false)

  const metrics = useAiMetrics()
  const conversations = useAiConversations(flaggedOnly)
  const errors = useAiErrors()
  const config = useAiConfig()
  const saveConfig = useSaveAiConfig()
  const flush = useFlushAiCache()
  const m = metrics.data
  const openErrors = errors.data?.filter((e) => !e.resolved).length

  return (
    <div>
      <PageHeader
        eyebrow={t('adminAi.eyebrow')}
        title={t('adminAi.title')}
        subtitle={t('adminAi.subtitle')}
        actions={
          <>
            <Badge tone="success">{t('adminAi.operational')}</Badge>
            {m && <span className="flex items-center gap-1 text-xs text-muted"><Icon name="sync" className="text-[16px]!" />{t('adminAi.ping', { ms: m.pingMs })}</span>}
            <Button variant="outline" isLoading={flush.isPending} onClick={() => flush.mutate(undefined, { onSuccess: () => { setFlushed(true); setTimeout(() => setFlushed(false), 3000) } })}>
              <Icon name="cached" className="me-1 align-middle text-[18px]!" />{flushed ? t('adminAi.flushed') : t('adminAi.flush')}
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="chat" label={t('adminAi.kpi.conversations')} value={m ? formatNumber(m.totalConversations) : '–'} hint={m && t('adminAi.kpi.conversationsHint', { value: m.conversationsChangePercent })} />
        <StatCard icon="timer" label={t('adminAi.kpi.response')} value={m ? `${m.avgResponseSeconds}s` : '–'} hint={m && t('adminAi.kpi.responseHint', { ms: Math.abs(m.latencyChangeMs) })} />
        <StatCard icon="check_circle" label={t('adminAi.kpi.errorRate')} value={m ? `${m.errorRatePercent}%` : '–'} hint={m && t('adminAi.kpi.errorHint', { value: m.errorSlaPercent })} />
        <StatCard icon="group" label={t('adminAi.kpi.activeUsers')} value={m ? formatNumber(m.activeUsersToday) : '–'} hint={m && t('adminAi.kpi.concurrent', { count: m.concurrentSessions })} />
      </div>

      <div className="mb-4">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { key: 'conversations', label: t('adminAi.tab.conversations'), count: conversations.data?.length },
            { key: 'errors', label: t('adminAi.tab.errors'), count: openErrors },
            { key: 'config', label: t('adminAi.tab.config') },
          ]}
        />
      </div>

      {tab === 'conversations' && (
        <TableCard>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div><h2 className="font-bold">{t('adminAi.conversations.title')}</h2><p className="text-xs text-muted">{t('adminAi.conversations.subtitle')}</p></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={flaggedOnly} onChange={(e) => setFlaggedOnly(e.target.checked)} />{t('adminAi.conversations.flaggedOnly')}</label>
          </div>
          <QueryBoundary query={conversations} isEmpty={(d) => d.length === 0}>
            {(rows) => (
              <table className="w-full min-w-[52rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {(['session', 'started', 'messages', 'intent', 'flagged'] as const).map((c) => <th key={c} className={thClass}>{t(`adminAi.conversations.col.${c}`)}</th>)}
                    <th className={thClass}>{t('adminUi.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((c) => (
                    <tr key={c.id} className="hover:bg-sand/60">
                      <td className={tdClass}><span className="font-mono text-xs text-muted">#{c.id}</span> · <span className="font-medium">{c.userName}</span> <span className="text-xs text-muted">({c.country})</span></td>
                      <td className={`${tdClass} whitespace-nowrap`}>{formatDate(c.startedAt, true)}</td>
                      <td className={tdClass}>{c.messageCount}</td>
                      <td className={tdClass}><span className="flex items-center gap-2"><Icon name={c.intentIcon} className="text-[18px]! text-brand" />{c.intent}</span></td>
                      <td className={tdClass}>{c.flagged ? <Badge tone="danger">{t('adminAi.conversations.yes', { reason: c.flagReason })}</Badge> : <Badge>{t('adminAi.conversations.no')}</Badge>}</td>
                      <td className={tdClass}><button type="button" className="text-sm font-semibold text-brand hover:underline" onClick={() => setActive(c)}>{t('adminAi.conversations.view')}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </QueryBoundary>
        </TableCard>
      )}

      {tab === 'errors' && (
        <TableCard>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div><h2 className="font-bold">{t('adminAi.errors.title')}</h2><p className="text-xs text-muted">{t('adminAi.errors.subtitle')}</p></div>
            {openErrors ? <Badge tone="danger">{t('adminAi.errors.open', { count: openErrors })}</Badge> : null}
          </div>
          <QueryBoundary query={errors} isEmpty={(d) => d.length === 0}>
            {(rows) => (
              <table className="w-full min-w-[44rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>{(['time', 'error', 'node', 'severity', 'status'] as const).map((c) => <th key={c} className={thClass}>{t(`adminAi.errors.col.${c}`)}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((e) => (
                    <tr key={e.id}>
                      <td className={`${tdClass} whitespace-nowrap`}>{formatDate(e.occurredAt, true)}</td>
                      <td className={tdClass}><p className="font-medium">{e.title}</p><p className="text-xs text-muted">{e.detail}</p></td>
                      <td className={tdClass}>{e.node}</td>
                      <td className={tdClass}><Badge tone={severityTone[e.severity]}>{t(`adminAi.errors.severity.${e.severity}`)}</Badge></td>
                      <td className={tdClass}>{e.resolved ? <span className="flex items-center gap-1 text-success"><Icon name="check" className="text-[18px]!" />{t('adminAi.errors.resolved')}</span> : <span className="font-semibold text-danger">{t('adminAi.errors.investigating')}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </QueryBoundary>
        </TableCard>
      )}

      {tab === 'config' && (
        <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
          <h2 className="font-bold">{t('adminAi.config.title')}</h2>
          <p className="mb-5 text-sm text-muted">{t('adminAi.config.subtitle')}</p>
          <QueryBoundary query={config}>
            {(data) => (
              <AiConfigForm
                config={data}
                isSaving={saveConfig.isPending}
                saved={saved}
                error={saveError}
                onSubmit={(values) => { setSaved(false); setSaveError(undefined); saveConfig.mutate(values, { onSuccess: () => setSaved(true), onError: (e) => setSaveError(getErrorMessage(e, t('common.error'))) }) }}
              />
            )}
          </QueryBoundary>
        </div>
      )}

      <Dialog
        open={active !== null}
        onClose={() => setActive(null)}
        side
        title={active ? t('adminAi.inspector.title', { id: active.id, user: active.userName }) : ''}
        footer={active && (
          <Button variant="outline" onClick={() => downloadFile(`${active.id}.json`, JSON.stringify(active, null, 2), 'application/json')}>
            <Icon name="download" className="me-1 align-middle text-[18px]!" />{t('adminAi.inspector.export')}
          </Button>
        )}
      >
        {active && (
          <>
            <Badge tone="neutral">{t('adminAi.inspector.readOnly')}</Badge>
            <section><h3 className="mb-1 text-xs font-bold uppercase text-muted">{t('adminAi.inspector.prompt')}</h3><p className="rounded-lg bg-sand p-3 text-sm">&ldquo;{active.prompt}&rdquo;</p></section>
            <section>
              <h3 className="mb-1 flex items-center justify-between text-xs font-bold uppercase text-muted">{t('adminAi.inspector.response')}<span className="font-mono normal-case">model: {active.model}</span></h3>
              <p className="rounded-lg border border-brand/30 bg-brand/5 p-3 text-sm">&ldquo;{active.response}&rdquo;</p>
            </section>
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-xs font-bold uppercase text-muted">{t('adminAi.inspector.latency')}</dt><dd className="font-semibold">{active.latencySeconds}s</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted">{t('adminAi.inspector.tokens')}</dt><dd className="font-semibold">{active.tokens}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted">{t('adminAi.inspector.safety')}</dt><dd className="font-semibold">{active.safety}</dd></div>
            </dl>
            <p className="text-xs text-muted">{t('adminAi.inspector.node', { node: active.node })}</p>
          </>
        )}
      </Dialog>
    </div>
  )
}
