import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { useFavorites } from '@/features/favorites/hooks/useFavorites'
import { formatMonth } from '@/lib/date'
import { paths } from '@/routes/paths'
import { useVisits } from '../hooks/useProfile'
import type { Visit } from '../types'

function downloadLog(visits: Visit[]) {
  const quote = (text: string) => `"${text.replaceAll('"', '""')}"`
  const rows = ['Place,Location,Visited', ...visits.map((v) => [v.name, v.location, v.visitedAt].map(quote).join(','))]
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'activity-log.csv' })
  document.body.append(link)
  link.click()
  link.remove()
  // Revoke later so the browser has time to start the download
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function ActivityTab() {
  const { t, i18n } = useTranslation()
  const favorites = useFavorites()
  const visits = useVisits()

  if (favorites.isPending || visits.isPending) return <LoadingState />
  if (favorites.isError || visits.isError) return <ErrorState onRetry={() => { void favorites.refetch(); void visits.refetch() }} />

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t('acc.profile.savedPlaces')}</h2>
          <Link to={paths.favorites} className="text-xs font-semibold text-primary">{t('acc.profile.viewAll')}</Link>
        </div>
        {favorites.data.length === 0 ? <EmptyState /> : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {favorites.data.slice(0, 3).map((place) => (
              <li key={place.id} className="rounded-xl bg-surface-container-low p-4">
                <p className="font-semibold">{place.name}</p>
                <p className="text-xs text-on-surface-variant">{place.location}</p>
                <p className="mt-2 flex items-center justify-between text-xs"><span className="flex items-center gap-1"><Icon name="star" className="text-[14px]! text-tertiary [font-variation-settings:'FILL'_1]" />{place.rating}</span><span>{place.priceFrom} EGP</span></p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-bold">{t('acc.profile.visits')}</h2>
        {visits.data.length === 0 ? <EmptyState /> : (
          <>
            <ul className="space-y-2">
              {visits.data.map((visit) => (
                <li key={visit.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-4">
                  <Icon name="domain_verification" className="text-brand" />
                  <div className="flex-1">
                    <p className="font-semibold">{visit.name}</p>
                    <p className="text-xs text-on-surface-variant">{visit.location} · {formatMonth(visit.visitedAt, i18n.language)}</p>
                  </div>
                  <span className="text-xs font-semibold text-brand">{t('acc.profile.ticket')}</span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => downloadLog(visits.data)} className="flex items-center gap-2 rounded-lg bg-surface-container px-4 py-2 text-xs font-semibold">
              <Icon name="download" className="text-[16px]!" />{t('acc.profile.download')}
            </button>
          </>
        )}
      </section>
    </div>
  )
}
