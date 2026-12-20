import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { FavoriteCard } from '../components/FavoriteCard'
import { useFavorites, useRemoveFavorite } from '../hooks/useFavorites'

export function FavoritesPage() {
  const { t } = useTranslation()
  const query = useFavorites()
  const remove = useRemoveFavorite()

  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  const places = query.data

  return (
    <div className="space-y-6">
      <PageBackground />
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">{t('acc.favorites.title')}</h1>
          <span className="rounded-full bg-surface-container-high px-3 py-0.5 text-xs font-semibold text-primary">{t('acc.favorites.count', { total: places.length })}</span>
        </div>
        {places.length > 0 && (
          <Link to={paths.journey} className="flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 text-sm font-medium text-white hover:bg-primary">
            {t('acc.favorites.build')}<Icon name="arrow_forward" className="text-[16px]! rtl:-scale-x-100" />
          </Link>
        )}
      </header>
      {remove.isError && <p role="alert" className="text-sm text-danger">{t('common.error')}</p>}
      {places.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-12 text-center shadow-sm">
          <Icon name="temple_hindu" className="text-[56px]! text-primary" />
          <h2 className="text-xl font-bold">{t('acc.favorites.emptyTitle')}</h2>
          <p className="text-sm text-on-surface-variant">{t('acc.favorites.emptyText')}</p>
          <Link to={paths.destinations} className="inline-block rounded-lg bg-primary-container px-5 py-2.5 text-sm font-semibold text-white">{t('nav.explore')}</Link>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {places.map((place) => <FavoriteCard key={place.id} place={place} onRemove={() => remove.mutate(place.id)} isRemoving={remove.isPending && remove.variables === place.id} />)}
        </ul>
      )}
    </div>
  )
}
