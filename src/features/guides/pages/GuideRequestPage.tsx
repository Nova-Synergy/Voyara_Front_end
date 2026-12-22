import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { useAuth } from '@/features/auth/context'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { formatDate, formatDay } from '@/lib/date'
import { paths } from '@/routes/paths'
import { GuideAvatar } from '../components/GuideAvatar'
import { REQUEST_PANEL_ID, RequestPanel } from '../components/RequestPanel'
import { cityName, languageName } from '../format'
import { useGuide, useRequestForGuide } from '../hooks/useGuides'
import { guideChatPath } from '../links'
import type { AvailabilityState } from '../types'

const availabilityStyle: Record<AvailabilityState, string> = {
  available: 'border-brand/30 bg-brand/5',
  partial: 'border-gold/40 bg-gold/10',
  booked: 'border-border bg-sand opacity-60',
}
const availabilityBadge: Record<AvailabilityState, string> = {
  available: 'bg-brand text-white dark:bg-[#0e7476]',
  partial: 'bg-gold text-[#1e242b]',
  booked: 'bg-muted/60 text-white',
}

const section = 'rounded-2xl border border-border bg-surface-container-lowest p-6 shadow-sm sm:p-7'

export function GuideRequestPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()
  const { isAuthenticated } = useAuth()
  const query = useGuide(id)
  // The same query the request panel uses, so the buttons below always agree with it
  const request = useRequestForGuide(id, isAuthenticated)
  const [preferredDate, setPreferredDate] = useState('')

  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState message={getErrorMessage(query.error, t('guides.notFound'))} onRetry={() => void query.refetch()} />
  const guide = query.data
  const activeRequest = request.data?.status === 'pending' || request.data?.status === 'accepted' ? request.data : null
  const canChat = request.data?.status === 'accepted'

  const goToRequest = () => {
    const panel = document.getElementById(REQUEST_PANEL_ID)
    panel?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    panel?.querySelector<HTMLElement>('input, select, textarea, a, button')?.focus({ preventScroll: true })
  }

  return (
    <div className="space-y-8">
      <PageBackground />

      <nav aria-label={t('guides.breadcrumb')} className="text-sm font-medium">
        <ol className="inline-flex flex-wrap items-center gap-2 text-on-surface-variant">
          <li><Link to={paths.home} className="hover:text-primary">{t('nav.home')}</Link></li>
          <li aria-hidden="true"><Icon name="chevron_right" className="text-xs! rtl:-scale-x-100" /></li>
          <li><Link to={paths.guides} className="hover:text-primary">{t('nav.experts')}</Link></li>
          <li aria-hidden="true"><Icon name="chevron_right" className="text-xs! rtl:-scale-x-100" /></li>
          <li aria-current="page" className="font-semibold text-on-surface">{guide.name}</li>
        </ol>
      </nav>

      <section className={cn(section, 'grid items-start gap-8 md:grid-cols-12 lg:p-8')}>
        <div className="md:col-span-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface-container shadow-md">
            <GuideAvatar name={guide.name} src={guide.avatarUrl} className="size-full rounded-none text-7xl" />
            <span className="absolute start-3 top-3 flex items-center gap-1 rounded-full bg-surface-container-lowest/95 px-3 py-1 text-xs font-bold text-brand shadow-sm backdrop-blur-sm">
              <Icon name="verified" className="text-[16px]! [font-variation-settings:'FILL'_1]" />
              {t('guides.verifiedGuide')}
            </span>
          </div>
        </div>

        <div className="flex h-full flex-col justify-between md:col-span-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
              <Icon name="verified_user" className="text-base!" />
              {t('guides.verifiedBy', { name: APP_NAME })}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{guide.name}</h1>
            <p className="mb-4 text-lg font-medium text-brand">{guide.title}</p>
            <p className="flex items-center gap-1.5 text-sm text-on-surface-variant">
              <Icon name="location_on" className="text-[16px]! text-secondary" />
              {cityName(t, guide.city)} · {guide.area}
            </p>

            <dl className="my-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-3 text-sm">
              {guide.reviewCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <Icon name="star" className="text-lg! text-gold [font-variation-settings:'FILL'_1]" />
                  <dt className="sr-only">{t('guides.stats.rating')}</dt>
                  <dd><span className="font-bold">{guide.rating.toFixed(2)}</span> <span className="text-on-surface-variant">{t('guides.reviewsCount', { count: guide.reviewCount })}</span></dd>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Icon name="bolt" className="text-lg! text-brand" />
                <dt className="sr-only">{t('guides.stats.response')}</dt>
                <dd className="font-semibold">{t('guides.responseRate', { rate: guide.responseRate })}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <Icon name="history_edu" className="text-lg! text-primary" />
                <dt className="sr-only">{t('guides.stats.experience')}</dt>
                <dd className="font-semibold">{t('guides.yearsExperience', { count: guide.yearsExperience })}</dd>
              </div>
            </dl>

            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">{t('guides.spoken')}</h2>
            <ul className="mb-6 flex flex-wrap gap-2">
              {guide.languages.map((language) => (
                <li key={language.code} className="flex items-center gap-1.5 rounded-full border border-border bg-sand px-3 py-1 text-xs font-semibold">
                  <Icon name="translate" className="text-xs! text-brand" />
                  {languageName(language.code, i18n.language)} ({t(`guides.levels.${language.level}`)})
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-2 flex flex-col justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">{t('guides.pricing')}</span>
              <span className="text-2xl font-extrabold">{t('guides.priceFromSession', { amount: guide.rate.toLocaleString(i18n.language) })}</span>
              <span className="block text-xs text-on-surface-variant">{t('guides.privateHours', { hours: guide.rateHours })}</span>
            </div>
            <div className="flex items-center gap-3">
              {canChat ? (
                <Link to={guideChatPath(guide.id)} className="flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-bold shadow-sm hover:bg-sand">
                  <Icon name="chat_bubble" className="text-lg!" />
                  {t('guides.message')}
                </Link>
              ) : (
                <button type="button" disabled title={t('guides.messageLocked')} className="flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-bold opacity-50">
                  <Icon name="lock" className="text-lg!" />
                  {t('guides.message')}
                </button>
              )}
              <button type="button" onClick={goToRequest} className="flex items-center gap-2 rounded-xl bg-primary-container px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-primary">
                <Icon name="calendar_today" className="text-lg!" />
                {activeRequest ? t('guides.viewRequest') : t('guides.requestExpert')}
              </button>
            </div>
          </div>
          {!canChat && <p className="mt-2 text-xs text-on-surface-variant sm:text-end">{t('guides.messageLocked')}</p>}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className={section}>
            <h2 className="mb-4 flex items-center gap-2.5 text-2xl font-bold">
              <Icon name="person" className="text-primary" />
              {t('guides.about', { name: guide.name.split(' ')[0] })}
            </h2>
            <p className="leading-relaxed text-on-surface/80">{guide.bio}</p>
            {guide.specialties.length > 0 && (
              <div className="mt-6 border-t border-border pt-6">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-on-surface-variant">{t('guides.specialties')}</h3>
                <ul className="flex flex-wrap gap-2.5">
                  {guide.specialties.map((specialty) => (
                    <li key={specialty} className="flex items-center gap-1.5 rounded-lg bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand">
                      <Icon name="workspace_premium" className="text-sm!" />
                      {specialty}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className={section}>
            <div className="mb-6 flex items-center gap-3">
              <h2 className="text-2xl font-bold">{t('guides.reviews')}</h2>
              {guide.reviewCount > 0 && <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-bold">★ {guide.rating.toFixed(2)} ({guide.reviewCount})</span>}
            </div>
            {guide.reviews.length === 0 ? (
              <p className="text-sm text-on-surface-variant">{t('guides.noReviews')}</p>
            ) : (
              <ul className="space-y-4">
                {guide.reviews.map((review) => (
                  <li key={review.id} className="rounded-xl border border-border bg-sand/70 p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold">{review.author}</p>
                        <p className="text-xs text-on-surface-variant">{t('guides.traveled', { date: formatDate(review.tripDate, i18n.language) })}</p>
                      </div>
                      <span className="flex text-gold" role="img" aria-label={t('guides.stars', { count: review.rating })}>
                        {Array.from({ length: review.rating }, (_, index) => <Icon key={index} name="star" className="text-base! [font-variation-settings:'FILL'_1]" />)}
                      </span>
                    </div>
                    <p className="text-sm italic leading-relaxed text-on-surface/80">{review.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className={cn(section, 'p-6')}>
            <h3 className="mb-1 flex items-center gap-2 text-base font-bold">
              <Icon name="event_available" className="text-primary" />
              {t('guides.availability.title')}
            </h3>
            <p className="mb-4 text-xs text-on-surface-variant">{t('guides.availability.text')}</p>
            <ul className="grid grid-cols-2 gap-2.5">
              {guide.availability.map((day) => (
                <li key={day.date}>
                  <button type="button" disabled={day.state === 'booked'} aria-pressed={preferredDate === day.date}
                    onClick={() => { setPreferredDate(day.date); goToRequest() }}
                    className={cn('flex w-full flex-col items-center rounded-xl border p-3 text-center transition enabled:hover:shadow-sm', availabilityStyle[day.state], preferredDate === day.date && 'ring-2 ring-primary')}>
                    <span className="text-xs font-bold">{formatDay(day.date, i18n.language)}</span>
                    <span className={cn('mt-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold', availabilityBadge[day.state])}>{t(`guides.availability.${day.state}`)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <RequestPanel guide={guide} preferredDate={preferredDate} />

          <section className="rounded-2xl border border-border bg-gradient-to-br from-surface-container-lowest to-sand p-5 shadow-sm">
            <div className="mb-2 flex items-center gap-3">
              <Icon name="shield" className="text-2xl! text-brand" />
              <h3 className="text-sm font-bold">{t('guides.protection.title', { name: APP_NAME })}</h3>
            </div>
            <p className="text-xs leading-normal text-on-surface/70">{t('guides.protection.text')}</p>
          </section>
        </aside>
      </div>
    </div>
  )
}
