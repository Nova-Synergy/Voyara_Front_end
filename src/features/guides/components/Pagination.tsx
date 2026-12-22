import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

/** Page numbers to show: first, last and the neighbours of the current page, with gaps as null */
function visiblePages(page: number, total: number): Array<number | null> {
  const wanted = [...new Set([1, page - 1, page, page + 1, total])].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b)
  return wanted.flatMap((value, index) => (index > 0 && value - wanted[index - 1] > 1 ? [null, value] : [value]))
}

interface Props {
  page: number
  pageSize: number
  totalCount: number
  onChange: (page: number) => void
}

export function Pagination({ page, pageSize, totalCount, onChange }: Props) {
  const { t } = useTranslation()
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  if (totalPages === 1) return null
  const button = 'flex size-9 items-center justify-center rounded-lg text-sm font-semibold transition disabled:opacity-40'
  return (
    <nav aria-label={t('guides.pagination.label')} className="flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t('guides.pagination.previous')} className={cn(button, 'bg-surface-container-lowest shadow-sm hover:bg-surface-container')}>
        <Icon name="chevron_left" className="rtl:-scale-x-100" />
      </button>
      {visiblePages(page, totalPages).map((value, index) =>
        value === null ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-on-surface-variant">…</span>
        ) : (
          <button key={value} type="button" aria-current={value === page ? 'page' : undefined} onClick={() => onChange(value)}
            className={cn(button, value === page ? 'bg-primary-container text-white' : 'bg-surface-container-lowest shadow-sm hover:bg-surface-container')}>
            {value}
          </button>
        ),
      )}
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label={t('guides.pagination.next')} className={cn(button, 'bg-surface-container-lowest shadow-sm hover:bg-surface-container')}>
        <Icon name="chevron_right" className="rtl:-scale-x-100" />
      </button>
    </nav>
  )
}
