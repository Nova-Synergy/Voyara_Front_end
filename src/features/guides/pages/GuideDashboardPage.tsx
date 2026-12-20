import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { cn } from '@/lib/cn'
import { GuideCard } from '../components/GuideCard'
import { GuideFilters } from '../components/GuideFilters'
import { Pagination } from '../components/Pagination'
import { useGuides } from '../hooks/useGuides'
import { defaultGuideFilters, parseGuideFilters, sortOptions, toSearchParams } from '../options'
import type { GuideFilters as Filters, GuideSort } from '../types'

const stats = [
  { key: 'vetted', value: '100%', tone: 'text-primary' },
  { key: 'rating', value: '4.96', tone: 'text-secondary' },
  { key: 'markup', value: '0%', tone: 'text-tertiary' },
] as const

export function GuideDashboardPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const filters = parseGuideFilters(params)
  const query = useGuides(filters)

  /** Any filter change goes back to page 1. The filters live in the address, so Back and shared links work. */
  const update = (patch: Partial<Filters>) => {
    setParams(toSearchParams({ ...filters, page: 1, ...patch }, defaultGuideFilters))
    if (patch.page) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <PageBackground />

      <section className="flex flex-col justify-between gap-6 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm md:flex-row md:items-end md:p-8">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-3 py-1 text-label-sm uppercase text-primary">
            <Icon name="verified" className="text-[15px]! [font-variation-settings:'FILL'_1]" />
            {t('guides.hero.badge')}
          </span>
          <h1 className="text-headline-lg-mobile md:text-headline-xl">{t('guides.hero.title')}</h1>
          <p className="text-body-lg text-on-surface-variant">{t('guides.hero.subtitle')}</p>
          <p className="flex items-center gap-1.5 pt-1 text-label-sm text-secondary">
            <span className="size-1.5 rounded-full bg-secondary" />
            {t('guides.hero.licensed')}
          </p>
        </div>
        <dl className="flex shrink-0 items-center gap-4 rounded-2xl bg-surface-container-low p-4">
          {stats.map((stat, index) => (
            <div key={stat.key} className={cn('flex flex-col', index > 0 && 'border-s border-surface-variant ps-4')}>
              <dd className={cn('order-1 text-headline-md', stat.tone)}>{stat.value}</dd>
              <dt className="order-2 text-label-sm text-on-surface-variant">{t(`guides.hero.stats.${stat.key}`)}</dt>
            </div>
          ))}
        </dl>
      </section>

      <GuideFilters filters={filters} availableCount={query.data?.availableCount} onChange={update} />

      {query.isPending && <LoadingState />}
      {query.isError && <ErrorState onRetry={() => void query.refetch()} />}
      {query.data && (
        <section className={cn('space-y-6 transition-opacity', query.isPlaceholderData && 'opacity-60')} aria-busy={query.isPlaceholderData}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-headline-sm">{t('guides.results.title')}</h2>
              <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-label-sm text-on-surface-variant">{t('guides.results.count', { count: query.data.totalCount })}</span>
            </div>
            <label className="flex items-center gap-2 text-sm text-on-surface-variant">
              {t('guides.sort.label')}
              <select value={filters.sort} onChange={(event) => update({ sort: event.target.value as GuideSort })}
                className="rounded-lg border border-border/50 bg-surface-container-lowest px-2 py-1.5 text-label-md text-primary shadow-sm outline-brand">
                {sortOptions.map((option) => <option key={option} value={option}>{t(`guides.sort.${option}`)}</option>)}
              </select>
            </label>
          </div>

          {query.data.items.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-12 text-center shadow-sm">
              <Icon name="person_search" className="text-[56px]! text-primary" />
              <h3 className="text-xl font-bold">{t('guides.results.emptyTitle')}</h3>
              <p className="text-sm text-on-surface-variant">{t('guides.results.emptyText')}</p>
              <button type="button" onClick={() => update({ ...defaultGuideFilters, sort: filters.sort })} className="rounded-lg bg-primary-container px-5 py-2.5 text-sm font-semibold text-white">
                {t('guides.filters.reset')}
              </button>
            </div>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {query.data.items.map((guide) => <GuideCard key={guide.id} guide={guide} />)}
            </ul>
          )}

          <Pagination page={query.data.pageNumber} pageSize={query.data.pageSize} totalCount={query.data.totalCount} onChange={(page) => update({ page })} />
        </section>
      )}
    </div>
  )
}
