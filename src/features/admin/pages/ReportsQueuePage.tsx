import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, Button, ConfirmDialog, FilterBar, Icon, PageHeader, Pagination, QueryBoundary, SearchBox, SelectField, StatCard, TableCard, tdClass, thClass } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { USE_MOCKS } from '@/lib/mock'
import { formatDate } from '@/lib/format'
import type { MockReportStatus, ReportAction, ReportTarget, ReportViolation } from '../api/reports'
import { useReportAction, useReportSummary, useReports } from '../hooks/useReports'

const VIOLATIONS: ReportViolation[] = ['inaccurateLogistics', 'guidelineBreach', 'spam', 'offensive']
const STATUSES: MockReportStatus[] = ['pending', 'investigating', 'actionTaken', 'resolved', 'dismissed']
const tones: Record<MockReportStatus, 'gold' | 'brand' | 'success' | 'neutral'> = { pending: 'gold', investigating: 'brand', actionTaken: 'brand', resolved: 'success', dismissed: 'neutral' }
const TARGETS = ['review', 'user', 'guide', 'destination', 'content']
const targetIcons: Record<string, string> = { review: 'rate_review', guide: 'badge', comment: 'chat_bubble', transit: 'directions_subway', user: 'person', destination: 'place', content: 'article' }
const QUICK: ReportAction[] = ['dismiss', 'hide', 'warn', 'suspend']
const PAGE_SIZE = 6

export function ReportsQueuePage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [violation, setViolation] = useState<ReportViolation | ''>('')
  const [targetType, setTargetType] = useState<ReportTarget | ''>('')
  const [status, setStatus] = useState<MockReportStatus | ''>('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [pending, setPending] = useState<{ ids: string[]; action: ReportAction } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const id = setTimeout(() => { setDebounced(search); setPage(1) }, 300)
    return () => clearTimeout(id)
  }, [search])

  const reports = useReports({ search: debounced, violation, targetType, status, page, pageSize: PAGE_SIZE })
  const summary = useReportSummary()
  const act = useReportAction()
  const run = (ids: string[], action: ReportAction) =>
    act.mutate({ ids, action }, {
      onSuccess: () => { setPending(null); setError(null); setSelected((s) => s.filter((id) => !ids.includes(id))) },
      onError: (e) => { setPending(null); setError(getErrorMessage(e, t('common.error'))) },
    })
  /** Destructive actions ask for confirmation, the rest run immediately. */
  const request = (ids: string[], action: ReportAction) => (['suspend', 'hide', 'delete', 'dismiss'].includes(action) ? setPending({ ids, action }) : run(ids, action))
  const reset = () => { setSearch(''); setDebounced(''); setViolation(''); setTargetType(''); setStatus(''); setPage(1) }

  const rows = reports.data?.items ?? []
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const s = summary.data

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={t('adminReports.eyebrow')}
        title={t('adminReports.title')}
        subtitle={t('adminReports.subtitle')}
        actions={
          <>
            <span className="flex items-center gap-1 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-muted"><Icon name="lock" className="text-[16px]!" />{t('adminReports.redacted')}</span>
            {USE_MOCKS && <Button variant="secondary" disabled={selected.length === 0} isLoading={act.isPending && pending === null} onClick={() => run(selected, 'resolve')}>
              <Icon name="verified" className="me-1 align-middle text-[18px]!" />{t('adminReports.resolveSelected', { count: selected.length })}
            </Button>}
          </>
        }
      />

      {USE_MOCKS && <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="pending_actions" label={t('adminReports.stat.pending')} value={s?.pending ?? '–'} hint={s ? t('adminReports.stat.today', { count: s.pendingToday }) : undefined} />
        <StatCard icon="gavel" label={t('adminReports.stat.actionTaken')} value={s?.actionTaken ?? '–'} hint={t('adminReports.stat.past48')} />
        <StatCard icon="directions_subway" label={t('adminReports.stat.logistics')} value={s?.logisticsDisputes ?? '–'} hint={t('adminReports.stat.transit')} />
        <StatCard icon="task_alt" label={t('adminReports.stat.resolved')} value={s?.resolved ?? '–'} hint={s ? t('adminReports.stat.sla', { value: s.slaPercent }) : undefined} />
      </div>}

      <FilterBar>
        <SearchBox label={t('adminReports.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
        {USE_MOCKS ? <SelectField label={t('adminReports.type')} value={violation} onChange={(e) => { setViolation(e.target.value as ReportViolation | ''); setPage(1) }}>
          <option value="">{t('adminReports.allTypes')}</option>{VIOLATIONS.map((v) => <option key={v} value={v}>{t(`adminReports.violation.${v}`)}</option>)}
        </SelectField> : <SelectField label={t('adminReports.type')} value={targetType} onChange={(e) => { setTargetType(e.target.value as ReportTarget | ''); setPage(1) }}>
          <option value="">{t('adminReports.allTypes')}</option>{TARGETS.map((v) => <option key={v} value={v}>{t(`adminReports.target.${v}`)}</option>)}
        </SelectField>}
        <SelectField label={t('adminUi.status')} value={status} onChange={(e) => { setStatus(e.target.value as MockReportStatus | ''); setPage(1) }}>
          <option value="">{t('adminReports.allStatuses')}</option>
          {STATUSES.filter((v) => USE_MOCKS || v !== 'dismissed').map((v) => <option key={v} value={v}>{t(`adminReports.status.${v}`)}</option>)}
        </SelectField>
        <Button variant="outline" onClick={reset}><Icon name="filter_alt_off" className="me-1 align-middle text-[18px]!" />{t('adminReports.reset')}</Button>
      </FilterBar>

      {error && <p role="alert" className="mb-4 rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger">{error}</p>}

      <TableCard>
        <QueryBoundary query={reports} isEmpty={(d) => d.items.length === 0}>
          {(data) => (
            <>
              <table className="w-full min-w-[60rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {USE_MOCKS && <th className={thClass}><input type="checkbox" aria-label={t('adminUi.selectAll')} checked={allSelected} onChange={(e) => setSelected(e.target.checked ? data.items.map((r) => r.id) : [])} /></th>}
                    <th className={thClass}>{t('adminReports.col.target')}</th>
                    <th className={thClass}>{t(USE_MOCKS ? 'adminReports.col.violation' : 'adminReports.col.targetType')}</th>
                    <th className={thClass}>{t('adminReports.col.reason')}</th>
                    <th className={thClass}>{t('adminReports.col.reported')}</th>
                    <th className={thClass}>{t('adminUi.status')}</th>
                    <th className={thClass}>{t('adminReports.col.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.length === 0 && <tr><td colSpan={USE_MOCKS ? 7 : 6} className="px-4 py-8 text-center text-sm text-muted">{t('common.empty')}</td></tr>}
                  {data.items.map((report) => {
                    const open = report.status === 'pending' || report.status === 'investigating' || report.status === 'actionTaken'
                    const actions: ReportAction[] = USE_MOCKS ? QUICK : report.status === 'pending' ? ['investigate'] : report.status === 'investigating'
                      ? [...(report.availableActions ?? []).map((value) => value.toLowerCase() as ReportAction), 'dismiss']
                      : report.status === 'actionTaken' ? ['recordOutcome'] : []
                    return (
                      <tr key={report.id} className="align-top hover:bg-sand/60">
                        {USE_MOCKS && <td className={tdClass}><input type="checkbox" aria-label={t('adminUi.selectRow', { id: report.id })} checked={selected.includes(report.id)} onChange={(e) => setSelected((cur) => (e.target.checked ? [...cur, report.id] : cur.filter((id) => id !== report.id)))} /></td>}
                        <td className={tdClass}>
                          <div className="flex items-start gap-2">
                            <Icon name={targetIcons[report.targetType] ?? 'article'} className="mt-0.5 text-[20px]! text-brand" />
                            <div>
                              <p className="font-medium">{report.targetTitle}</p>
                              <p className="text-xs text-muted">{report.targetRef}{report.region && ` · ${report.region}`}</p>
                            </div>
                          </div>
                        </td>
                        <td className={tdClass}>{t(USE_MOCKS ? `adminReports.violation.${report.violation}` : `adminReports.target.${report.targetType}`)}</td>
                        <td className={`${tdClass} max-w-sm`}>
                          <p>&ldquo;{report.reason}&rdquo;</p>
                          <p className="mt-1 text-xs text-muted">{t('adminReports.reporter')}: {t('adminReports.confidential')}</p>
                        </td>
                        <td className={`${tdClass} whitespace-nowrap`}>{report.reportedAt ? formatDate(report.reportedAt, true) : '—'}</td>
                        <td className={tdClass}><Badge tone={tones[report.status]}>{t(`adminReports.status.${report.status}`)}</Badge></td>
                        <td className={tdClass}>
                          <div className="flex flex-wrap gap-1.5">
                            {actions.map((action) => (
                              <button
                                key={action}
                                type="button"
                                disabled={!open || act.isPending || (!USE_MOCKS && action !== 'investigate' && action !== 'dismiss' && action !== 'recordOutcome' && !report.availableActions?.some((available) => available.toLowerCase() === action))}
                                onClick={() => request([report.id], action)}
                                className={`rounded-md border px-2 py-1 text-xs font-semibold disabled:opacity-40 ${action === 'suspend' ? 'border-danger/40 text-danger hover:bg-danger/10' : 'border-border hover:bg-sand'}`}
                              >
                                {t(`adminReports.action.${action}`)}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.totalCount} onChange={setPage} />
            </>
          )}
        </QueryBoundary>
      </TableCard>

      {USE_MOCKS && <aside className="mt-6 flex gap-3 rounded-xl border border-border bg-sand p-4 text-sm text-muted">
        <Icon name="policy" className="text-brand" />
        <div>
          <p className="font-semibold text-ink">{t('adminReports.policyTitle')}</p>
          <p className="mt-1">{t('adminReports.policyBody')}</p>
        </div>
      </aside>}

      <ConfirmDialog
        open={pending !== null}
        title={pending ? t(`adminReports.confirm.${pending.action}.title`) : ''}
        message={pending ? t(`adminReports.confirm.${pending.action}.message`) : ''}
        confirmLabel={pending ? t(`adminReports.action.${pending.action}`) : ''}
        isLoading={act.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && run(pending.ids, pending.action)}
      />
    </div>
  )
}
