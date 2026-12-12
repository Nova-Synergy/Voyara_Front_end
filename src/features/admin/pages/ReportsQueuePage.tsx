import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, Button, ConfirmDialog, FilterBar, Icon, PageHeader, Pagination, QueryBoundary, SearchBox, SelectField, TableCard, tdClass, thClass } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { formatDate } from '@/lib/format'
import type { AdminReport, ReportAction, ReportStatus } from '../api/reports'
import { useReportAction, useReports } from '../hooks/useReports'

const STATUSES: ReportStatus[] = ['pending', 'investigating', 'actionTaken', 'resolved']
const tones: Record<ReportStatus, 'gold' | 'brand' | 'success'> = { pending: 'gold', investigating: 'gold', actionTaken: 'brand', resolved: 'success' }
const PAGE_SIZE = 20

export function ReportsQueuePage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [status, setStatus] = useState<ReportStatus | ''>('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<{ id: string; action: ReportAction } | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { const id = setTimeout(() => { setDebounced(search); setPage(1) }, 300); return () => clearTimeout(id) }, [search])

  const reports = useReports({ search: debounced, violation: '', status, page, pageSize: PAGE_SIZE })
  const act = useReportAction()
  const run = (id: string, action: ReportAction) => act.mutate({ id, action }, {
    onSuccess: () => { setPending(null); setError(null) },
    onError: (e) => { setPending(null); setError(getErrorMessage(e, t('common.error'))) },
  })
  const reset = () => { setSearch(''); setDebounced(''); setStatus(''); setPage(1) }
  const actionsFor = (report: AdminReport) => {
    if (report.status === 'pending') return ['investigate'] as ReportAction[]
    if (report.status === 'investigating') return [...(report.availableActions ?? []).map((a) => a.toLowerCase() as ReportAction), 'dismiss' as ReportAction]
    if (report.status === 'actionTaken') return ['outcome'] as ReportAction[]
    return []
  }

  return <div className="admin-page">
    <PageHeader eyebrow={t('adminReports.eyebrow')} title={t('adminReports.title')} subtitle={t('adminReports.subtitle')}
      actions={<span className="flex items-center gap-1 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-muted"><Icon name="lock" className="text-[16px]!" />{t('adminReports.redacted')}</span>} />
    <FilterBar>
      <SearchBox label={t('adminReports.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
      <SelectField label={t('adminUi.status')} value={status} onChange={(e) => { setStatus(e.target.value as ReportStatus | ''); setPage(1) }}>
        <option value="">{t('adminReports.allStatuses')}</option>
        {STATUSES.map((v) => <option key={v} value={v}>{t(`adminReports.status.${v}`, v)}</option>)}
      </SelectField>
      <Button variant="outline" onClick={reset}><Icon name="filter_alt_off" className="me-1 align-middle text-[18px]!" />{t('adminReports.reset')}</Button>
    </FilterBar>
    {error && <p role="alert" className="mb-4 rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger">{error}</p>}
    <TableCard>
      <QueryBoundary query={reports} isEmpty={(d) => d.items.length === 0}>{(data) => <>
        <table className="w-full min-w-[48rem]">
          <thead className="border-b border-border bg-sand"><tr>
            <th className={thClass}>{t('adminReports.col.target')}</th><th className={thClass}>{t('adminReports.col.reason')}</th>
            <th className={thClass}>{t('adminReports.col.reported')}</th><th className={thClass}>{t('adminUi.status')}</th><th className={thClass}>{t('adminReports.col.actions')}</th>
          </tr></thead>
          <tbody className="divide-y divide-border">{data.items.map((report) => <tr key={report.id} className="align-top hover:bg-sand/60">
            <td className={tdClass}><p className="font-medium">{report.targetTitle}</p><p className="text-xs text-muted">{report.targetRef}</p></td>
            <td className={`${tdClass} max-w-sm`}><p>{report.reason}</p><p className="mt-1 text-xs text-muted">{t('adminReports.reporter')}: {t('adminReports.confidential')}</p></td>
            <td className={`${tdClass} whitespace-nowrap`}>{report.reportedAt ? formatDate(report.reportedAt, true) : '—'}</td>
            <td className={tdClass}><Badge tone={tones[report.status]}>{t(`adminReports.status.${report.status}`)}</Badge></td>
            <td className={tdClass}><div className="flex flex-wrap gap-1.5">{actionsFor(report).map((action) => <button key={action} type="button" disabled={act.isPending}
              onClick={() => action === 'suspend' ? setPending({ id: report.id, action }) : run(report.id, action)}
              className={`rounded-md border px-2 py-1 text-xs font-semibold disabled:opacity-40 ${action === 'suspend' ? 'border-danger/40 text-danger hover:bg-danger/10' : 'border-border hover:bg-sand'}`}>
              {t(`adminReports.action.${action}`, action)}
            </button>)}</div></td>
          </tr>)}</tbody>
        </table>
        <Pagination page={page} pageSize={PAGE_SIZE} total={data.totalCount} onChange={setPage} />
      </>}</QueryBoundary>
    </TableCard>
    <ConfirmDialog open={pending !== null} title={pending ? t(`adminReports.confirm.${pending.action}.title`) : ''}
      message={pending ? t(`adminReports.confirm.${pending.action}.message`) : ''} confirmLabel={pending ? t(`adminReports.action.${pending.action}`) : ''}
      isLoading={act.isPending} onClose={() => setPending(null)} onConfirm={() => pending && run(pending.id, pending.action)} />
  </div>
}
