import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import type { FavoritePlace } from '../types'

/** Shows the photo, or an icon when there is none or it fails to load */
function PlaceImage({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed)
    return <div role="img" aria-label={name} className="flex size-full items-center justify-center bg-sand text-brand/40"><Icon name="account_balance" className="text-[56px]!" /></div>
  return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className="size-full object-cover" />
}

export function FavoriteCard({ place, onRemove, isRemoving }: { place: FavoritePlace; onRemove: () => void; isRemoving: boolean }) {
  const { t } = useTranslation()
  const to = paths.destinationDetails.replace(':id', place.id)
  return (
    <li className={cn('relative overflow-hidden rounded-xl border border-border/50 bg-surface-container-lowest shadow-sm transition hover:shadow-md', isRemoving && 'opacity-50')}>
      <Link to={to} className="block">
        <div className="h-48 bg-surface-container">
          <PlaceImage key={place.imageUrl ?? 'none'} src={place.imageUrl} name={place.name} />
        </div>
        <div className="space-y-2 p-4">
          {place.location && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant"><Icon name="location_on" className="text-[14px]! text-brand" />{place.location}</p>
          )}
          <h2 className="font-bold">{place.name}</h2>
          <div className="flex items-end justify-between">
            {place.rating ? (
              <span className="flex items-center gap-1 text-xs font-bold"><Icon name="star" className="text-[16px]! text-tertiary [font-variation-settings:'FILL'_1]" />{place.rating}</span>
            ) : <span />}
            {place.priceFrom !== undefined && (
              <span className="text-end">
                <span className="block text-[11px] font-bold text-on-surface-variant">{t('acc.favorites.from')}</span>
                <span className="text-lg font-bold text-primary">{place.priceFrom} {place.currency ?? 'EGP'}</span>
              </span>
            )}
          </div>
        </div>
      </Link>
      {place.isOpen !== undefined && (
        <span className="absolute start-3 top-3 rounded-full bg-surface-container-lowest/95 px-2.5 py-1 text-[11px] font-bold text-on-surface backdrop-blur-sm">{t(place.isOpen ? 'acc.favorites.open' : 'acc.favorites.closed')}</span>
      )}
      <button type="button" onClick={onRemove} disabled={isRemoving} aria-label={t('acc.favorites.remove', { name: place.name })}
        className="absolute end-3 top-3 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/95 text-primary shadow backdrop-blur-sm">
        <Icon name="favorite" className="text-[20px]! [font-variation-settings:'FILL'_1]" />
      </button>
    </li>
  )
}
