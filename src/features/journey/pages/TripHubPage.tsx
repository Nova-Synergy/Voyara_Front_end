import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { AddStopForm } from '../components/AddStopForm'
import { DayTabs } from '../components/DayTabs'
import { RegenerateForm } from '../components/RegenerateForm'
import { StopCard } from '../components/StopCard'
import { TransferRow } from '../components/TransferRow'
import { useCopyLink } from '../hooks/useCopyLink'
import { useAddDay, useJourney } from '../hooks/useJourney'
import type { Journey } from '../types'
import { dayStats, formatNumber, formatShortDate } from '../utils'

const PANEL_ID = 'trip-hub-day-panel'
const headerButton = 'flex h-10 items-center gap-1.5 rounded-lg bg-surface-container-lowest px-4 text-label-md text-on-surface shadow-sm transition-all hover:bg-surface-container'

// The key gives each trip a fresh page state
export function TripHubPage() {
  const { id = '' } = useParams()
  return <TripHubLoader key={id} id={id} />
}

function TripHubLoader({ id }: { id: string }) {
  const query = useJourney(id)
  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  if (!query.data) return <p className="text-center text-muted">404 - Journey not found</p>
  return <TripHub journey={query.data} />
}

function TripHub({ journey }: { journey: Journey }) {
  const { t, i18n } = useTranslation()
  const [selectedId, setSelectedId] = useState(journey.days[0]?.id)
  const [isAdding, setAdding] = useState(false)
  const addDay = useAddDay(journey.id)
  const share = useCopyLink()
  const dayIndex = Math.max(0, journey.days.findIndex((item) => item.id === selectedId))
  const day = journey.days[dayIndex]
  const stats = day && dayStats(day)
  const first = journey.days[0]
  const last = journey.days.at(-1)

  const selectDay = (id: string) => {
    setSelectedId(id)
    setAdding(false)
  }

  return (
    <div className="space-y-6">
      <PageBackground />
      <nav aria-label="breadcrumb" className="flex items-center gap-2 text-label-md">
        <Link to={paths.home} className="flex items-center gap-1 text-on-surface-variant transition-colors hover:text-primary"><Icon name="home" className="text-[16px]!" />{t('journey.hub.home')}</Link>
        <span aria-hidden="true" className="text-label-sm text-outline">/</span>
        <span className="font-semibold text-on-surface">{t('journey.hub.crumb')}</span>
      </nav>

      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-label-sm uppercase tracking-wider text-tertiary"><Icon name="explore" className="text-[16px]!" />{t('journey.hub.kicker')}</p>
          <h1 className="text-headline-xl tracking-tight text-on-surface">{t('journey.hub.title', { name: journey.title })}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => window.print()} className={headerButton}><Icon name="file_download" className="text-[18px]! text-secondary" />{t('journey.hub.exportPdf')}</button>
          <button type="button" onClick={() => void share.copy()} className={headerButton}>
            <Icon name={share.status === 'copied' ? 'check' : 'share'} className="text-[18px]! text-secondary" />
            {t(share.status === 'copied' ? 'journey.linkCopied' : share.status === 'failed' ? 'journey.copyFailed' : 'journey.hub.share')}
          </button>
          {day && (
            <button type="button" onClick={() => setAdding(true)} className="flex h-10 items-center gap-1.5 rounded-lg bg-secondary px-4 text-label-md text-on-secondary shadow-sm transition-all hover:opacity-90 dark:bg-[#0e7476]">
              <Icon name="add_location_alt" className="text-[18px]!" />{t('journey.hub.addPlace')}
            </button>
          )}
        </div>
      </header>

      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-low p-4 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary"><Icon name="sailing" className="text-[20px]!" /></span>
            <span className="text-headline-sm text-on-surface">{journey.title}</span>
          </div>
          {first && last && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 text-label-md text-on-surface shadow-sm">
              <Icon name="calendar_month" className="text-[16px]! text-primary" />
              {formatShortDate(first.date, i18n.language)} – {formatShortDate(last.date, i18n.language)} ({t('journey.daysCount', { count: journey.days.length })})
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 text-label-md text-on-surface shadow-sm">
            <Icon name="group" className="text-[16px]! text-secondary" />{t('journey.travelers', { count: journey.travelers })}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-secondary-container px-3 py-1 text-label-sm uppercase tracking-wide text-on-secondary-container md:self-auto">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-secondary" />{t('journey.hub.activeTrip')}
        </span>
      </section>

      {day && stats ? (
        <div className="flex flex-col gap-5">
          <DayTabs
            variant="card"
            days={journey.days}
            activeId={day.id}
            onSelect={selectDay}
            panelId={PANEL_ID}
            ariaLabel={t('journey.days')}
            label={(item, index) => t('journey.hub.dayLabel', { number: index + 1, date: formatShortDate(item.date, i18n.language), title: item.title })}
            trailing={
              <button type="button" disabled={addDay.isPending} onClick={() => addDay.mutate()} className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-surface-container px-3.5 text-label-md text-primary transition-colors hover:bg-surface-container-highest disabled:opacity-50">
                <Icon name="add" className="text-[18px]!" />{t('journey.hub.addDay')}
              </button>
            }
          />

          <div role="tabpanel" id={PANEL_ID} aria-labelledby={`${PANEL_ID}-tab-${day.id}`} className="flex flex-col gap-5">
            <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low px-5 py-3 text-body-md text-on-surface-variant sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-on-surface"><Icon name="pin_drop" className="text-[18px]! text-primary" />{t('journey.stopsPlanned', { count: stats.stops })}</span>
                <span className="flex items-center gap-1.5"><Icon name="schedule" className="text-[18px]! text-secondary" />{t('journey.hub.onSite', { hours: formatNumber(stats.onSiteHours, i18n.language) })}</span>
                <span className="flex items-center gap-1.5"><Icon name="directions_car" className="text-[18px]! text-tertiary" />{t('journey.hub.transitKm', { km: formatNumber(stats.distanceKm, i18n.language) })}</span>
              </div>
              {day.weather && <span className="self-start rounded bg-surface-container-high px-2 py-0.5 text-label-sm sm:self-auto">{t('journey.hub.weather', { value: day.weather })}</span>}
            </div>

            {day.stops.length === 0 ? (
              <div className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-3xl bg-surface-container-lowest p-10 text-center shadow-sm">
                <span aria-hidden="true" className="mb-5 flex size-20 items-center justify-center rounded-3xl bg-surface-container-low text-primary"><Icon name="luggage" className="text-[40px]!" /></span>
                <h2 className="mb-2 text-headline-lg tracking-tight text-on-surface">{t('journey.hub.emptyTitle')}</h2>
                <p className="mb-6 max-w-md text-body-lg text-on-surface-variant">{t('journey.hub.emptyText')}</p>
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <Link to={paths.assistant} className="flex h-12 items-center gap-2 rounded-xl bg-primary-container px-6 text-headline-sm text-on-primary shadow-md transition hover:bg-primary">
                    <Icon name="smart_toy" className="text-[20px]!" />{t('journey.empty.cta')}
                  </Link>
                  <button type="button" onClick={() => setAdding(true)} className="h-12 rounded-xl bg-surface-container px-6 text-headline-sm text-on-surface transition-colors hover:bg-surface-container-high">{t('journey.hub.addStop')}</button>
                </div>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {day.stops.map((stop, index) => (
                  <Fragment key={stop.id}>
                    <StopCard journeyId={journey.id} dayId={day.id} stop={stop} index={index} count={day.stops.length} />
                    {stop.transfer && index < day.stops.length - 1 && <TransferRow transfer={stop.transfer} />}
                  </Fragment>
                ))}
              </ul>
            )}

            {isAdding ? (
              <AddStopForm journeyId={journey.id} dayId={day.id} dayNumber={dayIndex + 1} onClose={() => setAdding(false)} />
            ) : (
              day.stops.length > 0 && (
                <button type="button" onClick={() => setAdding(true)} className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-surface-container-low/60 py-4 text-[15px] font-bold text-primary transition-all hover:bg-surface-container-low">
                  <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-surface-container-high transition-colors group-hover:bg-primary-container group-hover:text-on-primary"><Icon name="add" className="text-[18px]!" /></span>
                  {t('journey.hub.addStopToDay', { number: dayIndex + 1 })}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">{t('journey.hub.noDays')}</p>
      )}

      <section className="rounded-3xl bg-surface-container-low p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-xl bg-primary-container text-on-primary shadow-sm"><Icon name="auto_fix_high" className="text-[22px]!" /></span>
            <div>
              <h2 className="text-headline-md text-on-surface">{t('journey.hub.adjustTitle')}</h2>
              <p className="text-body-md text-on-surface-variant">{t('journey.hub.adjustText')}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 self-start rounded-full bg-surface-container-highest px-3 py-1 text-label-sm text-on-surface-variant md:self-auto"><Icon name="bolt" className="text-[14px]! text-tertiary" />{t('journey.hub.instant')}</span>
        </div>
        <RegenerateForm journeyId={journey.id} inputId="trip-hub-regenerate" showIdeas />
      </section>
    </div>
  )
}
