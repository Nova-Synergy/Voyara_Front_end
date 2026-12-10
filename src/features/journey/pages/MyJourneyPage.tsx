import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { APP_NAME } from '@/lib/brand'
import { paths } from '@/routes/paths'
import { DayTabs } from '../components/DayTabs'
import { RegenerateForm } from '../components/RegenerateForm'
import { StopCompactCard } from '../components/StopCompactCard'
import { useCopyLink } from '../hooks/useCopyLink'
import { useActiveJourney, useRemoveStop } from '../hooks/useJourney'
import type { Journey } from '../types'
import { countStops, dayStats, formatNumber, formatTime } from '../utils'

const PANEL_ID = 'journey-day-panel'

export function MyJourneyPage() {
  const query = useActiveJourney()
  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  return query.data && query.data.days.length > 0 ? <ActiveJourney journey={query.data} /> : <NoJourney />
}

function NoJourney() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl bg-surface-container-lowest p-10 text-center shadow-sm">
      <PageBackground />
      <span aria-hidden="true" className="mb-4 flex size-20 items-center justify-center rounded-full bg-surface-container-high text-primary"><Icon name="explore" className="text-[40px]!" /></span>
      <h1 className="mb-2 text-headline-lg tracking-tight text-on-surface">{t('journey.empty.title')}</h1>
      <p className="mb-6 max-w-md text-body-lg text-on-surface-variant">{t('journey.empty.text')}</p>
      <Link to={paths.assistant} className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-8 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
        <Icon name="smart_toy" className="text-[18px]!" />{t('journey.empty.cta')}
      </Link>
    </div>
  )
}

function ActiveJourney({ journey }: { journey: Journey }) {
  const { t, i18n } = useTranslation()
  const [selectedId, setSelectedId] = useState(journey.days[0].id)
  const remove = useRemoveStop(journey.id)
  const share = useCopyLink()
  // The selected day can disappear after a refresh, so fall back to the first one
  const dayIndex = Math.max(0, journey.days.findIndex((item) => item.id === selectedId))
  const day = journey.days[dayIndex]
  const stats = dayStats(day)
  const hubPath = paths.tripHub.replace(':id', journey.id)

  return (
    <div className="space-y-6">
      <PageBackground />
      <nav aria-label="breadcrumb" className="flex items-center gap-2 text-label-md text-on-surface-variant">
        <Icon name="explore" className="text-[18px]! text-secondary" />
        <span>{t('journey.crumb')}</span>
        <span aria-hidden="true">/</span>
        <span className="text-body-md-medium text-on-surface">{t('journey.overview')}</span>
      </nav>

      <header className="flex flex-col justify-between gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-sm md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-2 text-label-sm uppercase tracking-wide text-secondary">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-secondary" />{t('journey.active')}
          </p>
          <h1 className="text-headline-lg tracking-tight text-on-surface">{journey.title}</h1>
          <p className="text-body-md-medium text-on-surface-variant">{t('journey.daysCount', { count: journey.days.length })} · {t('journey.stopsPlanned', { count: countStops(journey) })}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" onClick={() => void share.copy(new URL(hubPath, window.location.origin).href)} className="flex h-11 items-center gap-2 rounded-lg bg-surface-container-low px-4 text-label-md text-secondary transition-colors hover:bg-surface-container">
            <Icon name={share.status === 'copied' ? 'check' : 'ios_share'} className="text-[19px]!" />
            {t(share.status === 'copied' ? 'journey.linkCopied' : share.status === 'failed' ? 'journey.copyFailed' : 'journey.share')}
          </button>
          <Link to={hubPath} className="flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
            {t('journey.openHub')}<Icon name="arrow_forward" className="text-[18px]! rtl:-scale-x-100" />
          </Link>
        </div>
      </header>

      <DayTabs
        variant="pill"
        days={journey.days}
        activeId={day.id}
        onSelect={setSelectedId}
        panelId={PANEL_ID}
        ariaLabel={t('journey.days')}
        label={(item, index) => t('journey.dayTitle', { number: index + 1, title: item.title })}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div role="tabpanel" id={PANEL_ID} aria-labelledby={`${PANEL_ID}-tab-${day.id}`} className="flex flex-col gap-4 lg:col-span-8">
          {day.stops.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
              <Icon name="luggage" className="text-[40px]! text-primary" />
              <p className="text-headline-sm text-on-surface">{t('journey.emptyDayTitle')}</p>
              <Link to={paths.assistant} className="text-label-md text-primary">{t('journey.empty.cta')}</Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {day.stops.map((stop, index) => (
                <StopCompactCard key={stop.id} stop={stop} index={index} isRemoving={remove.isPending && remove.variables === stop.id} onRemove={() => remove.mutate(stop.id)} />
              ))}
            </ul>
          )}
          {remove.isError && <p role="alert" className="text-sm text-danger">{t('common.error')}</p>}

          <section className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-headline-sm text-on-surface"><Icon name="auto_fix_high" className="text-[20px]! text-primary" />{t('journey.reviseTitle')}</h2>
            <RegenerateForm journeyId={journey.id} inputId="journey-regenerate" />
          </section>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <section className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm text-on-surface">{t('journey.route.title')}</h2>
              <span className="rounded-full bg-secondary-fixed/50 px-2 py-0.5 text-label-sm text-secondary">{t('journey.route.day', { number: dayIndex + 1 })}</span>
            </div>
            <div className="relative flex h-48 items-end overflow-hidden rounded-lg bg-linear-to-br from-secondary to-primary-container p-2 text-on-primary">
              <Icon name="map" className="absolute end-3 top-3 text-[72px]! opacity-20" />
              <div className="relative flex w-full items-center justify-between text-label-sm">
                <span className="flex items-center gap-1"><Icon name="distance" className="text-[14px]!" />{t('journey.route.distance', { km: formatNumber(stats.distanceKm, i18n.language) })}</span>
                <span className="flex items-center gap-1"><Icon name="directions_car" className="text-[14px]!" />{t('journey.route.transit', { minutes: stats.transitMinutes })}</span>
              </div>
            </div>
            <dl className="flex flex-col gap-1 pt-1 text-body-md text-on-surface-variant">
              {day.stops[0] && <div className="flex items-center justify-between"><dt>{t('journey.route.start')}</dt><dd className="text-body-md-medium text-on-surface">{formatTime(day.stops[0].startTime, i18n.language)}</dd></div>}
              <div className="flex items-center justify-between"><dt>{t('journey.route.budget')}</dt><dd className="text-body-md-medium text-primary">{t('journey.route.budgetValue', { amount: formatNumber(day.budgetEgp, i18n.language) })}</dd></div>
            </dl>
          </section>
          <aside className="flex items-start gap-3 rounded-xl bg-surface-container-low p-4">
            <Icon name="verified_user" className="mt-0.5 text-[22px]! text-secondary" />
            <div className="flex flex-col gap-0.5">
              <p className="text-label-md text-on-surface">{t('journey.guaranteeTitle', { name: APP_NAME })}</p>
              <p className="text-label-sm text-on-surface-variant">{t('journey.guaranteeText')}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
