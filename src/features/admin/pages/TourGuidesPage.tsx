import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { Pagination } from '@/features/guides/components/Pagination'
import { languageName } from '@/features/guides/format'
import { useAdminGuides } from '@/features/guides/hooks/useAdminGuides'
import { defaultAdminFilters, destinations, guideStatuses, languageCodes, parseAdminFilters, toSearchParams } from '@/features/guides/options'
import type { AdminGuideFilters, GuideStatus } from '@/features/guides/types'
import { cn } from '@/lib/cn'
import { USE_MOCKS } from '@/lib/mock'
import { GuideDossier } from '../components/GuideDossier'
import { TourGuidesTable } from '../components/TourGuidesTable'

const selectClass = 'h-11 appearance-none rounded-lg bg-surface-container-low ps-3 pe-8 text-sm font-medium outline-brand'

function StatCard({ label, value, icon, tone, iconTone }: { label: string; value: number; icon: string; tone: string; iconTone: string }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{label}</span>
        <span className={cn('rounded-lg p-1.5', iconTone)}><Icon name={icon} className="block text-[18px]!" /></span>
      </div>
      <span className={cn('mt-4 text-headline-xl', tone)}>{value}</span>
    </div>
  )
}

export function TourGuidesPage() {
  const { t, i18n } = useTranslation()
  const [params, setParams] = useSearchParams()
  // The search text is not kept in the address: typing would fight the Back button
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const filters = { ...parseAdminFilters(params), q }
  const query = useAdminGuides(filters)
  const [selectedId, setSelectedId] = useState<string>()

  const update = (patch: Partial<AdminGuideFilters>) =>
    setParams((current) => toSearchParams({ ...parseAdminFilters(current), page: 1, ...patch }, defaultAdminFilters))

  // Send the search after a short pause in typing
  useEffect(() => {
    const timer = setTimeout(() => setQ(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const changeSearch = (value: string) => {
    setSearch(value)
    if (filters.page !== 1) update({ page: 1 })
  }

  const isFiltered = JSON.stringify({ ...filters, page: 1 }) !== JSON.stringify(defaultAdminFilters)
  const reset = () => { setSearch(''); setQ(''); setParams(new URLSearchParams()) }

  const data = query.data
  const selected = data?.items.find((guide) => guide.id === selectedId) ?? data?.items[0]
  const stats = data?.stats
  const statusCounts: Partial<Record<GuideStatus, number>> | undefined = stats && { approved: stats.approved, pending: stats.pending, suspended: stats.suspended }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-1 text-label-sm text-on-surface-variant">
          <span>{t('admin.console')}</span><span className="text-outline-variant">/</span><span>{t('admin.operations')}</span><span className="text-outline-variant">/</span>
          <span className="font-medium text-on-surface">{t('admin.tourGuides')}</span>
        </p>
        <h1 className="text-headline-lg font-bold tracking-tight">{t('tourGuides.title')}</h1>
        <p className="text-sm text-on-surface-variant">{t('tourGuides.subtitle')}</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label={t('tourGuides.stats.total')} value={stats.total} icon="badge" tone="text-on-surface" iconTone="bg-surface-container-low text-secondary" />
          <StatCard label={t('tourGuides.stats.approved')} value={stats.approved} icon="verified" tone="text-secondary" iconTone="bg-secondary-container text-on-secondary-container" />
          <StatCard label={t('tourGuides.stats.pending')} value={stats.pending} icon="pending_actions" tone="text-tertiary" iconTone="bg-tertiary-fixed text-on-tertiary-fixed" />
          <StatCard label={t('tourGuides.stats.suspended')} value={stats.suspended} icon="warning" tone="text-error" iconTone="bg-error-container text-on-error-container" />
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[20px]! text-on-surface-variant" />
          <input type="search" value={search} onChange={(event) => changeSearch(event.target.value)} aria-label={t('tourGuides.filters.search')} placeholder={t('tourGuides.filters.search')}
            className="h-11 w-full rounded-lg bg-surface-container-low ps-10 pe-4 text-sm text-on-surface outline-brand placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label={t('tourGuides.filters.status')} value={filters.status} onChange={(event) => update({ status: event.target.value as AdminGuideFilters['status'] })} className={selectClass}>
            <option value="all">{t('tourGuides.filters.allStatuses')}</option>
            {guideStatuses.map((status) => <option key={status} value={status}>{t(`tourGuides.status.${status}`)}{statusCounts?.[status] !== undefined && ` (${statusCounts[status]})`}</option>)}
          </select>
          {/* The API filters by status and name only */}
          {USE_MOCKS && <><select aria-label={t('tourGuides.filters.city')} value={filters.city} onChange={(event) => update({ city: event.target.value })} className={selectClass}>
            <option value="all">{t('tourGuides.filters.allCities')}</option>
            {destinations.map((slug) => <option key={slug} value={slug}>{t(`guides.cities.${slug}`)}</option>)}
          </select>
          <select aria-label={t('tourGuides.filters.language')} value={filters.language} onChange={(event) => update({ language: event.target.value })} className={selectClass}>
            <option value="all">{t('tourGuides.filters.allLanguages')}</option>
            {languageCodes.map((code) => <option key={code} value={code}>{languageName(code, i18n.language)}</option>)}
          </select></>}
          <button type="button" disabled={!isFiltered} onClick={reset} className="flex h-11 items-center gap-1 rounded-lg bg-surface-container-low px-3.5 text-label-md text-on-surface-variant hover:bg-surface-container-high disabled:opacity-50">
            <Icon name="restart_alt" className="text-[16px]!" />
            {t('tourGuides.filters.reset')}
          </button>
        </div>
      </div>

      {query.isPending && <LoadingState />}
      {query.isError && <ErrorState onRetry={() => void query.refetch()} />}
      {data && (
        <div className={cn('flex flex-col items-start gap-6 transition-opacity xl:flex-row', query.isPlaceholderData && 'opacity-60')} aria-busy={query.isPlaceholderData}>
          <div className="w-full overflow-hidden rounded-xl border border-border/50 bg-surface-container-lowest shadow-sm xl:flex-1">
            {data.items.length === 0 ? (
              <p className="p-10 text-center text-sm text-on-surface-variant">{t('tourGuides.empty')}</p>
            ) : (
              <TourGuidesTable guides={data.items} selectedId={selected?.id} onSelect={setSelectedId} />
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low/40 p-4 text-label-sm text-on-surface-variant">
              <span>{t('tourGuides.showing', { count: data.items.length, total: data.totalCount })}</span>
              <Pagination page={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} onChange={(page) => update({ page })} />
            </div>
          </div>
          {selected && <GuideDossier key={selected.id} guide={selected} />}
        </div>
      )}
    </div>
  )
}
