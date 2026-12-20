import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { GuideRequestsPanel } from '../components/GuideRequestsPanel'
import { StopCard } from '../components/StopCard'
import { useJourney, useRegenerateJourney, useRemoveStop } from '../hooks/useJourney'
import { formatClock } from '../utils'

export function MyJourneyPage() {
  const { t, i18n } = useTranslation()
  const query = useJourney()
  const journey = query.data
  const remove = useRemoveStop(journey?.id ?? '')
  const regenerate = useRegenerateJourney(journey?.id ?? '')
  const [dayId, setDayId] = useState<string>()
  const [prompt, setPrompt] = useState('')

  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  const stopCount = journey?.days.reduce((total, day) => total + day.stops.length, 0) ?? 0

  if (!journey || stopCount === 0) {
    return (
      <div className="space-y-6">
        <PageBackground />
        <div className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl border border-border/50 bg-surface-container-lowest p-10 text-center shadow-sm">
          <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-surface-container-high"><Icon name="explore" className="text-[40px]! text-primary" /></div>
          <h1 className="mb-2 text-headline-lg">{t('journey.empty.title')}</h1>
          <p className="mb-6 max-w-md text-body-lg text-on-surface-variant">{t('journey.empty.text')}</p>
          <Link to={paths.assistant} className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary-container px-8 text-label-md text-on-primary shadow-sm hover:bg-primary">
            <Icon name="smart_toy" className="text-[18px]!" />
            {t('journey.empty.cta')}
            <Icon name="arrow_forward" className="text-[18px]! rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="mx-auto max-w-xl"><GuideRequestsPanel /></div>
      </div>
    )
  }

  const day = journey.days.find((item) => item.id === dayId) ?? journey.days[0]
  const dayNumber = journey.days.indexOf(day) + 1

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const value = prompt.trim()
    if (value) regenerate.mutate(value, { onSuccess: () => setPrompt('') })
  }

  return (
    <div className="space-y-6">
      <PageBackground />

      <header className="rounded-xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
        <p className="mb-1 flex items-center gap-2 text-label-sm uppercase tracking-wide text-secondary">
          <span className="size-2.5 rounded-full bg-secondary" />
          {t('journey.active')}
        </p>
        <h1 className="text-headline-lg">{journey.title}</h1>
        <p className="mt-1 text-body-md-medium text-on-surface-variant">{t('journey.summary', { days: journey.days.length, count: stopCount })}</p>
      </header>

      <div role="tablist" aria-label={t('journey.days')} className="flex items-center gap-2 overflow-x-auto pb-1">
        {journey.days.map((item, index) => {
          const selected = item.id === day.id
          return (
            <button key={item.id} type="button" role="tab" id={`tab-${item.id}`} aria-selected={selected} aria-controls="journey-day-panel" onClick={() => setDayId(item.id)}
              className={cn('flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-label-md transition', selected ? 'bg-primary-container text-on-primary shadow-sm' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface')}>
              <Icon name={item.icon} className="text-[16px]!" />
              {t('journey.dayTab', { number: index + 1, label: item.label })}
            </button>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div id="journey-day-panel" role="tabpanel" aria-labelledby={`tab-${day.id}`} className="space-y-4 lg:col-span-8">
          {remove.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(remove.error, t('common.error'))}</p>}
          {day.stops.length === 0 ? (
            <p className="rounded-xl border border-border/50 bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant shadow-sm">{t('journey.dayEmpty')}</p>
          ) : (
            <ul className="space-y-3">
              {day.stops.map((stop, index) => (
                <StopCard key={stop.id} stop={stop} index={index} onRemove={() => remove.mutate(stop.id)} isRemoving={remove.isPending && remove.variables === stop.id} />
              ))}
            </ul>
          )}

          <form onSubmit={submit} className="space-y-3 rounded-xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
            <label htmlFor="journey-prompt" className="flex items-center gap-2 text-headline-sm">
              <Icon name="auto_fix_high" className="text-[20px]! text-primary" />
              {t('journey.regenerate.title')}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="journey-prompt" type="text" value={prompt} maxLength={300} onChange={(event) => setPrompt(event.target.value)} placeholder={t('journey.regenerate.placeholder')}
                className="h-11 flex-1 rounded-lg bg-surface-container-low px-4 text-sm text-on-surface outline-none placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20" />
              <button type="submit" disabled={!prompt.trim() || regenerate.isPending}
                className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-container px-6 text-label-md text-on-primary shadow-sm transition hover:bg-primary disabled:opacity-50">
                <Icon name="cached" className={cn('text-[18px]!', regenerate.isPending && 'animate-spin')} />
                {t(regenerate.isPending ? 'journey.regenerate.working' : 'journey.regenerate.submit')}
              </button>
            </div>
            {regenerate.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(regenerate.error, t('common.error'))}</p>}
            {regenerate.isSuccess && <p role="status" className="text-sm text-secondary">{t('journey.regenerate.done')}</p>}
          </form>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <section aria-labelledby="journey-route" className="space-y-3 rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 id="journey-route" className="text-headline-sm">{t('journey.route.title')}</h2>
              <span className="rounded-full bg-secondary-fixed/50 px-2 py-0.5 text-label-sm text-secondary">{t('journey.route.day', { number: dayNumber })}</span>
            </div>
            <dl className="space-y-2 text-sm text-on-surface-variant">
              <div className="flex items-center justify-between"><dt className="flex items-center gap-1.5"><Icon name="route" className="text-[16px]!" />{t('journey.route.distance')}</dt><dd className="text-body-md-medium text-on-surface">{t('journey.route.km', { value: day.distanceKm })}</dd></div>
              <div className="flex items-center justify-between"><dt className="flex items-center gap-1.5"><Icon name="directions_car" className="text-[16px]!" />{t('journey.route.transit')}</dt><dd className="text-body-md-medium text-on-surface">{t('journey.route.minutes', { value: day.transitMinutes })}</dd></div>
              <div className="flex items-center justify-between"><dt>{t('journey.route.start')}</dt><dd className="text-body-md-medium text-on-surface">{formatClock(day.startTime, i18n.language)}</dd></div>
              <div className="flex items-center justify-between"><dt>{t('journey.route.budget')}</dt><dd className="text-body-md-medium text-primary">~{t('guides.price', { amount: day.budget.toLocaleString(i18n.language) })}</dd></div>
            </dl>
          </section>

          <GuideRequestsPanel />

          <div className="flex items-start gap-3 rounded-xl bg-surface-container-low p-4">
            <Icon name="verified_user" className="mt-0.5 shrink-0 text-[22px]! text-secondary" />
            <div>
              <p className="text-label-md">{t('journey.guarantee.title', { name: APP_NAME })}</p>
              <p className="text-label-sm text-on-surface-variant">{t('journey.guarantee.text')}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
