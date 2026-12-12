import { useTranslation } from 'react-i18next'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/date'
import { useMySuggestions } from '../hooks/useSuggestions'
import type { SuggestionStatus } from '../suggestionTypes'

const statusStyle: Record<SuggestionStatus, { dot: string; badge: string }> = {
  pending: { dot: 'bg-tertiary-container animate-pulse', badge: 'bg-tertiary-fixed text-on-tertiary-fixed-variant' },
  approved: { dot: 'bg-secondary', badge: 'bg-secondary-container text-on-secondary-container' },
  rejected: { dot: 'bg-error', badge: 'bg-error-container text-on-error-container' },
  revision: { dot: 'bg-error', badge: 'bg-error-container text-on-error-container' },
}

function formatSubmittedAt(iso: string, language: string): string | null {
  if (!iso || Number.isNaN(Date.parse(iso))) return null
  return formatRelative(iso, language)
}

export function MySuggestions() {
  const { t, i18n } = useTranslation()
  const query = useMySuggestions()
  const hasUnexpectedData = !query.isPending && !query.isError && query.data != null && !Array.isArray(query.data)
  const items = Array.isArray(query.data) ? query.data : []

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-headline-sm text-on-surface">
          <Icon name="history_edu" className="text-[22px]! text-secondary" />{t('suggest.mine.title')}
        </h2>
        {!query.isPending && !query.isError && !hasUnexpectedData && Array.isArray(query.data) && (
          <span className="rounded bg-surface-container-low px-2 py-0.5 text-code-sm text-on-surface-variant">{t('suggest.mine.count', { total: items.length })}</span>
        )}
      </div>
      <p className="text-body-md text-on-surface-variant">{t('suggest.mine.hint')}</p>

      {query.isPending ? <LoadingState /> : (query.isError || hasUnexpectedData) ? <ErrorState onRetry={() => void query.refetch()} /> : items.length === 0 ? <EmptyState /> : (
        <ul className="flex flex-col gap-2.5">
          {items.map((item) => {
            const style = statusStyle[item.status] ?? statusStyle.pending
            const when = formatSubmittedAt(item.submittedAt, i18n.language)
            return (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-container-low p-3 transition-colors hover:bg-surface-container">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', style.dot)} />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-label-md text-on-surface">{item.name}</span>
                    <span className="text-code-sm text-on-surface-variant">{when ? t('suggest.mine.submitted', { when }) : '—'}</span>
                  </div>
                </div>
                <span className={cn('inline-flex shrink-0 rounded-full px-2.5 py-1 text-label-sm', style.badge)}>{t(`suggest.status.${item.status}`, { defaultValue: item.status })}</span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="flex items-start gap-2.5 rounded-lg bg-surface-container p-3">
        <Icon name="policy" className="mt-0.5 text-[20px]! text-secondary" />
        <div className="flex flex-col">
          <span className="text-label-sm font-bold text-on-surface">{t('suggest.mine.standardTitle')}</span>
          <span className="text-body-md text-on-surface-variant">{t('suggest.mine.standardText')}</span>
        </div>
      </div>
    </section>
  )
}
