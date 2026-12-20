import { useTranslation } from 'react-i18next'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { Badge } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { formatMonth } from '@/lib/date'
import { useDeleteReview, useMyReviews } from '../hooks/useReviews'
import type { Review } from '../types'

const tones = { approved: 'success', pending: 'gold', rejected: 'danger' } as const

export function MyReviews({ onEdit, onDeleted }: { onEdit: (review: Review) => void; onDeleted: (id: string) => void }) {
  const { t, i18n } = useTranslation()
  const query = useMyReviews()
  const remove = useDeleteReview()

  return (
    <section className="space-y-3 rounded-xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('acc.review.past')}</h2>
        {query.data && <Badge>{t('acc.review.total', { total: query.data.length })}</Badge>}
      </div>
      <p className="text-sm text-on-surface-variant">{t('acc.review.pastHint')}</p>
      {remove.isError && <p role="alert" className="text-sm text-danger">{t('common.error')}</p>}
      {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : query.data.length === 0 ? <EmptyState /> : (
        <ul className="space-y-3">
          {query.data.map((review) => (
            <li key={review.id} className="flex items-center gap-2 rounded-lg bg-surface-container-low p-3">
              {review.photoUrl && <img src={review.photoUrl} alt="" className="size-11 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm">{review.destinationName}<Badge tone={tones[review.status]}>{t(`acc.review.status.${review.status}`)}</Badge></p>
                <p className="flex items-center gap-1 text-xs text-on-surface-variant"><Icon name="star" className="text-[14px]! text-tertiary-container [font-variation-settings:'FILL'_1]" />{review.rating}.0 · {formatMonth(review.visitDate, i18n.language)}</p>
              </div>
              <button type="button" aria-label={t('acc.review.edit', { name: review.destinationName })} onClick={() => onEdit(review)} className="flex p-1.5"><Icon name="edit" className="text-[18px]!" /></button>
              <button type="button" aria-label={t('acc.review.delete', { name: review.destinationName })} disabled={remove.isPending} className="flex p-1.5 hover:text-danger"
                onClick={() => { if (window.confirm(t('acc.review.confirmDelete'))) remove.mutate(review.id, { onSuccess: () => onDeleted(review.id) }) }}>
                <Icon name="delete" className="text-[18px]!" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
