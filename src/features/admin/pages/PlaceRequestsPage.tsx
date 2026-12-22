import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Badge, Button, Dialog, FilterBar, Icon, PageHeader, Pagination, QueryBoundary, SearchBox, SelectField, Tabs, TextareaField,
} from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { downloadCsv } from '@/lib/download'
import { formatDate } from '@/lib/format'
import { USE_MOCKS } from '@/lib/mock'
import type { DecisionReason, PlaceDecision, PlaceRequest, PlaceRequestStatus } from '../api/placeRequests'
import { usePlaceDecision, usePlaceRequestCounts, usePlaceRequests } from '../hooks/usePlaceRequests'

// The real API only knows pending, approved and rejected; "needs revision" exists in the sample data only
const TABS: Array<PlaceRequestStatus | 'all'> = USE_MOCKS ? ['all', 'pending', 'needsRevision', 'approved'] : ['all', 'pending', 'approved', 'rejected']
const REASONS: DecisionReason[] = ['duplicate', 'inaccurate', 'lowQuality', 'outOfScope', 'missingInfo']
const tones = { pending: 'gold', needsRevision: 'neutral', approved: 'success', rejected: 'danger' } as const
const PAGE_SIZE = 5

export function PlaceRequestsPage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<PlaceRequestStatus | 'all'>('pending')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  const [active, setActive] = useState<PlaceRequest | null>(null)
  const [mode, setMode] = useState<Exclude<PlaceDecision, 'approve'> | null>(null)
  const [reason, setReason] = useState<DecisionReason>('duplicate')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const id = setTimeout(() => { setDebounced(search); setPage(1) }, 300)
    return () => clearTimeout(id)
  }, [search])

  const requests = usePlaceRequests({ status: tab, search: debounced, page, pageSize: PAGE_SIZE })
  const counts = usePlaceRequestCounts()
  const decision = usePlaceDecision()

  const close = () => { setActive(null); setMode(null); setMessage(''); setError(null) }
  const open = (request: PlaceRequest) => { close(); setActive(request) }
  const submit = (request: PlaceRequest, kind: PlaceDecision) => {
    if (kind !== 'approve' && !message.trim()) return setError(t('adminPlaces.messageRequired'))
    decision.mutate(
      { id: request.id, decision: kind, ...(kind === 'approve' ? {} : { reason, message: message.trim() }) },
      { onSuccess: close, onError: (e) => setError(getErrorMessage(e, t('common.error'))) },
    )
  }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={t('adminPlaces.eyebrow')}
        title={t('adminPlaces.title')}
        subtitle={t('adminPlaces.pendingCount', { count: counts.data?.pending ?? 0 })}
        actions={
          <Button variant="outline" onClick={() => downloadCsv('place-requests.csv', (requests.data?.items ?? []).map((r) => ({ id: r.id, name: r.name, governorate: r.governorate, contributor: r.contributorName, status: r.status, submitted: r.submittedAt })))}>
            <Icon name="download" className="me-1 align-middle text-[18px]!" />{t('adminUi.exportCsv')}
          </Button>
        }
      />

      <FilterBar>
        <Tabs items={TABS.map((k) => ({ key: k, label: t(`adminPlaces.tab.${k}`), count: counts.data?.[k] }))} value={tab} onChange={(k) => { setTab(k); setPage(1) }} />
        <SearchBox label={t('adminPlaces.search')} value={search} onChange={(e) => setSearch(e.target.value)} className="ms-auto max-w-xs" />
      </FilterBar>

      <div className="overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm">
        <QueryBoundary query={requests} isEmpty={(d) => d.items.length === 0}>
          {(data) => (
            <>
              <ul className="divide-y divide-border">
                {data.items.map((request) => (
                  <li key={request.id}>
                    <button type="button" onClick={() => open(request)} className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-start hover:bg-sand/60">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-xs text-muted">
                          <span className="font-mono">#{request.id}</span>
                          <Badge tone={tones[request.status]}>{t(`adminPlaces.status.${request.status}`)}</Badge>
                          {request.priority === 'high' && <Badge tone="danger">{t('adminPlaces.highPriority')}</Badge>}
                        </p>
                        <h3 className="mt-1 text-base font-bold">{request.name}</h3>
                        <p className="text-sm text-muted">{request.governorate ? `${t('adminPlaces.governorate')}: ${request.governorate} · ` : ''}{request.submittedAt ? formatDate(request.submittedAt, true) : '—'}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                        <span className="flex items-center gap-1"><Icon name="account_circle" className="text-[18px]!" />{request.contributorName} ({request.contributorId})</span>
                        <span className="flex items-center gap-1"><Icon name="photo_library" className="text-[18px]!" />{t('adminPlaces.assets', { count: request.photoCount })}</span>
                        {request.warning && <span className="flex items-center gap-1 text-danger"><Icon name="warning" className="text-[18px]!" />{t(`adminPlaces.warning.${request.warning}`)}</span>}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.totalCount} onChange={setPage} />
            </>
          )}
        </QueryBoundary>
      </div>

      <Dialog
        open={active !== null}
        onClose={close}
        side
        title={active ? active.name : ''}
        footer={active && (
          mode === null ? (
            <>
              {USE_MOCKS && <Button variant="outline" onClick={() => setMode('revision')}>{t('adminPlaces.requestRevision')}</Button>}
              <Button variant="danger" disabled={active.status !== 'pending'} onClick={() => setMode('reject')}>{t('adminPlaces.reject')}</Button>
              <Button variant="secondary" disabled={active.status !== 'pending'} isLoading={decision.isPending} onClick={() => submit(active, 'approve')}>
                <Icon name="check_circle" className="me-1 align-middle text-[18px]!" />{t('adminPlaces.approveIndex')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => { setMode(null); setError(null) }}>{t('adminUi.cancel')}</Button>
              <Button variant={mode === 'reject' ? 'danger' : 'secondary'} isLoading={decision.isPending} onClick={() => submit(active, mode)}>{t('adminPlaces.confirmNotify')}</Button>
            </>
          )
        )}
      >
        {active && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={tones[active.status]}>{t(`adminPlaces.status.${active.status}`)}</Badge>
              {active.category && <Badge tone="neutral">{active.category}</Badge>}
              <span className="font-mono text-xs text-muted">#{active.id}</span>
            </div>
            {active.photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">{active.photos.map((src) => <img key={src} src={src} alt="" className="aspect-video rounded-lg object-cover" />)}</div>
            ) : (
              <p className="flex items-center gap-2 rounded-lg bg-sand p-3 text-sm text-muted"><Icon name="photo_library" />{t('adminPlaces.assets', { count: active.photoCount })}</p>
            )}
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {active.governorate && <div><dt className="text-xs text-muted">{t('adminPlaces.governorate')}</dt><dd className="font-medium">{active.governorate}</dd></div>}
              <div><dt className="text-xs text-muted">{t('adminPlaces.coordinates')}</dt><dd className="font-medium">{active.latitude !== undefined ? `${active.latitude}, ${active.longitude}` : t('adminPlaces.warning.missingGeo')}</dd></div>
              <div><dt className="text-xs text-muted">{t('adminPlaces.submittedBy')}</dt><dd className="font-medium">{active.contributorName ?? active.contributorId}</dd></div>
              <div><dt className="text-xs text-muted">{t('adminPlaces.submittedOn')}</dt><dd className="font-medium">{active.submittedAt ? formatDate(active.submittedAt, true) : '—'}</dd></div>
            </dl>
            <section><h3 className="mb-1 text-xs font-bold uppercase text-muted">{t('adminPlaces.summary')}</h3><p className="text-sm">{active.summary}</p></section>
            <section><h3 className="mb-1 text-xs font-bold uppercase text-muted">{t('adminPlaces.practicalNotes')}</h3><p className="rounded-lg bg-sand p-3 text-sm">{active.practicalNotes}</p></section>
            {mode !== null && (
              <section className="space-y-3 rounded-lg border border-border p-3">
                <SelectField label={t('adminPlaces.reasonLabel')} value={reason} onChange={(e) => setReason(e.target.value as DecisionReason)}>
                  {REASONS.map((r) => <option key={r} value={r}>{t(`adminPlaces.reason.${r}`)}</option>)}
                </SelectField>
                <TextareaField label={t('adminPlaces.messageLabel')} value={message} onChange={(e) => setMessage(e.target.value)} error={error ?? undefined} />
              </section>
            )}
            {mode === null && error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </>
        )}
      </Dialog>
    </div>
  )
}
