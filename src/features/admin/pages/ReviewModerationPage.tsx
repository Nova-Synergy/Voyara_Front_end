import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Badge, Button, ConfirmDialog, Dialog, FilterBar, Icon, IconButton, PageHeader, Pagination, QueryBoundary, SearchBox, SelectField, StarRating, TableCard, Tabs, TextareaField, tdClass, thClass,
} from '@/components/admin/AdminUi'
import { downloadCsv } from '@/lib/download'
import { formatDate } from '@/lib/format'
import { getErrorMessage } from '@/api/errors'
import { USE_MOCKS } from '@/lib/mock'
import type { AdminReview, ReviewAction, ReviewStatus } from '../api/reviews'
import { useApproveReviews, useAutoClassify, useDeleteReview, useReviewCounts, useReviewDecision, useReviews } from '../hooks/useReviews'

const STATUSES: ReviewStatus[] = ['pending', 'approved', 'rejected', 'reported', 'hidden']
const tones = { pending: 'gold', approved: 'success', rejected: 'danger', reported: 'danger', hidden: 'neutral' } as const
const PAGE_SIZE = 10

/** Row actions available for each status. */
const rowActions: Record<ReviewStatus, Array<{ action: ReviewAction; icon: string; tone?: 'danger' | 'success' }>> = {
  pending: [{ action: 'approve', icon: 'check_circle', tone: 'success' }, { action: 'reject', icon: 'cancel', tone: 'danger' }, { action: 'hide', icon: 'visibility_off' }],
  reported: [{ action: 'approve', icon: 'check_circle', tone: 'success' }, { action: 'reject', icon: 'cancel', tone: 'danger' }, { action: 'hide', icon: 'visibility_off' }],
  approved: [{ action: 'restore', icon: 'undo' }, { action: 'hide', icon: 'visibility_off' }],
  rejected: [{ action: 'restore', icon: 'undo' }],
  hidden: [{ action: 'restore', icon: 'visibility' }],
}

export function ReviewModerationPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<ReviewStatus>('pending')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [rating, setRating] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [active, setActive] = useState<AdminReview | null>(null)
  const [note, setNote] = useState('')
  const [toDelete, setToDelete] = useState<AdminReview | null>(null)
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  useEffect(() => {
    const id = setTimeout(() => { setDebounced(search); setPage(1) }, 300)
    return () => clearTimeout(id)
  }, [search])

  const reviews = useReviews({ status, search: debounced, rating, page, pageSize: PAGE_SIZE })
  const counts = useReviewCounts()
  const decision = useReviewDecision()
  const approveMany = useApproveReviews()
  const remove = useDeleteReview()
  const classify = useAutoClassify()

  const fail = (error: unknown) => setMessage({ tone: 'error', text: getErrorMessage(error, t('common.error')) })
  const decide = (review: AdminReview, action: ReviewAction, reviewNote = '') =>
    decision.mutate({ id: review.id, action, note: reviewNote }, {
      onSuccess: () => { setActive(null); setNote(''); setSelected((s) => s.filter((id) => id !== review.id)); setMessage({ tone: 'ok', text: t(`adminReviews.done.${action}`) }) },
      onError: fail,
    })

  const rows = reviews.data?.items ?? []
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const canApproveSelected = status === 'pending' || status === 'reported'

  const changeStatus = (next: ReviewStatus) => { setStatus(next); setPage(1); setSelected([]) }
  const exportCsv = () =>
    downloadCsv(`reviews-${status}.csv`, rows.map((r) => ({ id: r.id, rating: r.rating, author: r.authorHandle, destination: r.destination, date: r.createdAt, status: r.status, review: r.body })))

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={t('adminReviews.eyebrow')}
        title={t('adminReviews.title')}
        subtitle={t('adminReviews.subtitle')}
        actions={
          <>
            {USE_MOCKS && <Button
              variant="secondary"
              disabled={!canApproveSelected || selected.length === 0}
              isLoading={approveMany.isPending}
              onClick={() => approveMany.mutate(selected, { onSuccess: () => { setSelected([]); setMessage({ tone: 'ok', text: t('adminReviews.done.approve') }) }, onError: fail })}
            >
              <Icon name="verified" className="me-1 align-middle text-[18px]!" />
              {t('adminReviews.approveSelected', { count: selected.length })}
            </Button>}
            {USE_MOCKS && <Button variant="outline" isLoading={classify.isPending} onClick={() => classify.mutate(undefined, { onSuccess: (r) => setMessage({ tone: 'ok', text: t('adminReviews.classified', { count: (r as { processed: number }).processed }) }), onError: fail })}>
              <Icon name="auto_fix_high" className="me-1 align-middle text-[18px]!" />
              {t('adminReviews.autoClassify')}
            </Button>}
            <IconButton icon="download" label={t('adminUi.exportCsv')} onClick={exportCsv} />
          </>
        }
      />

      {message && (
        <div role={message.tone === 'ok' ? 'status' : 'alert'} className={`mb-4 flex items-center justify-between rounded-lg px-4 py-2 text-sm ${message.tone === 'ok' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
          {message.text}
          <IconButton icon="close" label={t('adminUi.close')} onClick={() => setMessage(null)} />
        </div>
      )}

      <div className="mb-4">
        <Tabs items={STATUSES.map((s) => ({ key: s, label: t(`adminReviews.status.${s}`), count: counts.data?.[s] }))} value={status} onChange={changeStatus} />
      </div>

      <FilterBar>
        <SearchBox label={t('adminReviews.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectField label={t('adminReviews.minRating')} value={rating} onChange={(e) => { setRating(e.target.value); setPage(1) }}>
          <option value="">{t('adminReviews.anyRating')}</option>
          {[4, 3, 2, 1].map((n) => <option key={n} value={n}>{t('adminReviews.ratingAtLeast', { n })}</option>)}
        </SelectField>
      </FilterBar>

      <TableCard>
        <QueryBoundary query={reviews} isEmpty={(d) => d.items.length === 0}>
          {(data) => (
            <>
              <table className="w-full min-w-[56rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {USE_MOCKS && <th className={thClass}>
                      <input type="checkbox" aria-label={t('adminUi.selectAll')} checked={allSelected} onChange={(e) => setSelected(e.target.checked ? data.items.map((r) => r.id) : [])} />
                    </th>}
                    <th className={thClass}>{t('adminReviews.col.rating')}</th>
                    <th className={thClass}>{t('adminReviews.col.review')}</th>
                    <th className={thClass}>{t('adminReviews.col.author')}</th>
                    <th className={thClass}>{t('adminReviews.col.destination')}</th>
                    <th className={thClass}>{t('adminReviews.col.date')}</th>
                    <th className={thClass}>{t('adminUi.status')}</th>
                    <th className={thClass}>{t('adminUi.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((review) => (
                    <tr key={review.id} className="hover:bg-sand/60">
                      {USE_MOCKS && <td className={tdClass}>
                        <input type="checkbox" aria-label={t('adminUi.selectRow', { id: review.id })} checked={selected.includes(review.id)} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, review.id] : s.filter((id) => id !== review.id)))} />
                      </td>}
                      <td className={tdClass}><StarRating value={review.rating} /></td>
                      <td className={`${tdClass} max-w-sm`}>
                        <p className="line-clamp-2">{review.snippet}</p>
                        <button type="button" className="mt-1 text-xs font-semibold text-brand hover:underline" onClick={() => { setActive(review); setNote('') }}>{t('adminReviews.viewFull')}</button>
                      </td>
                      <td className={tdClass}>
                        <p className="font-medium">{review.authorName}</p>
                        <p className="text-xs text-muted">@{review.authorHandle}</p>
                      </td>
                      <td className={tdClass}>
                        <p className="font-medium">{review.destination}</p>
                        <p className="text-xs text-muted">{review.region}</p>
                      </td>
                      <td className={`${tdClass} whitespace-nowrap`}>{formatDate(review.createdAt)}</td>
                      <td className={tdClass}><Badge tone={tones[review.status]}>{t(`adminReviews.status.${review.status}`)}</Badge></td>
                      <td className={tdClass}>
                        <div className="flex gap-1">
                          {(USE_MOCKS ? rowActions[review.status] : rowActions[review.status].filter((a) => a.action === 'approve' || a.action === 'reject')).map((a) => (
                            <IconButton key={a.action} icon={a.icon} tone={a.tone} label={t(`adminReviews.action.${a.action}`)} disabled={decision.isPending} onClick={() => {
                              if (a.action === 'reject' && !USE_MOCKS) { setActive(review); setNote(''); return }
                              decide(review, a.action)
                            }} />
                          ))}
                          {USE_MOCKS && <IconButton icon="delete" tone="danger" label={t('adminUi.delete')} onClick={() => setToDelete(review)} />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.totalCount} onChange={setPage} />
            </>
          )}
        </QueryBoundary>
      </TableCard>

      <Dialog
        open={active !== null}
        onClose={() => setActive(null)}
        title={t('adminReviews.auditRecord')}
        footer={active && (
          <>
            <Button variant="outline" onClick={() => setActive(null)}>{t('adminUi.cancel')}</Button>
            {(USE_MOCKS || active.status === 'pending' || active.status === 'reported') && <>
              <Button variant="danger" isLoading={decision.isPending} disabled={!USE_MOCKS && !note.trim()} onClick={() => decide(active, 'reject', note)}>{t('adminReviews.reject')}</Button>
              <Button variant="secondary" isLoading={decision.isPending} onClick={() => decide(active, 'approve', note)}>{t('adminReviews.approvePublish')}</Button>
            </>}
          </>
        )}
      >
        {active && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold">{active.destination}</h3>
                <p className="text-xs text-muted">{active.region}</p>
              </div>
              <Badge tone={tones[active.status]}>{t(`adminReviews.status.${active.status}`)}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted">{t('adminReviews.col.rating')}</dt><dd><StarRating value={active.rating} /></dd></div>
              <div><dt className="text-xs text-muted">{t('adminReviews.col.date')}</dt><dd>{formatDate(active.createdAt, true)}</dd></div>
              <div><dt className="text-xs text-muted">{t('adminReviews.col.author')}</dt><dd>@{active.authorHandle}</dd></div>
              <div><dt className="text-xs text-muted">{t('adminReviews.userId')}</dt><dd>{active.authorId}</dd></div>
            </dl>
            {active.flags && (
              <p className="flex items-center gap-2 rounded-lg bg-gold/15 px-3 py-2 text-sm"><Icon name="info" className="text-[18px]!" />{active.flags}</p>
            )}
            <div>
              <p className="mb-1 text-xs font-bold uppercase text-muted">{t('adminReviews.content')}</p>
              <p className="whitespace-pre-line rounded-lg bg-sand p-3 text-sm">{active.body}</p>
            </div>
            <TextareaField label={t('adminReviews.auditNote')} value={note} onChange={(e) => setNote(e.target.value)} required={!USE_MOCKS} />
            {decision.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(decision.error, t('common.error'))}</p>}
          </>
        )}
      </Dialog>

      {USE_MOCKS && <ConfirmDialog
        open={toDelete !== null}
        title={t('adminReviews.deleteTitle')}
        message={t('adminReviews.deleteMessage')}
        confirmLabel={t('adminUi.delete')}
        isLoading={remove.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => { setToDelete(null); setMessage({ tone: 'ok', text: t('adminReviews.done.delete') }) }, onError: fail })}
      />}
    </div>
  )
}
