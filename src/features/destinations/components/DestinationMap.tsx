import { useTranslation } from 'react-i18next'
import { AppMap } from '@/components/map/AppMap'
import { Icon } from '@/components/ui/Icon'
import { useUserLocation } from '@/features/location/context'
import { directionsUrl, distanceKm, formatDistance, type Coords } from '@/features/location/geo'
import { LocationMessages, UseLocationButton } from '@/features/location/LocationControls'

/** Stays centred on the destination and adds the user's position and distance. */
export function DestinationMap({ name, position }: { name: string; position: Coords }) {
  const { t } = useTranslation()
  const { coords } = useUserLocation()
  const distance = coords ? distanceKm(coords, position) : undefined

  return (
    <section aria-labelledby="destination-map-heading" className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="destination-map-heading" className="text-headline-sm">{t('destinationMap.title')}</h2>
          <p className="text-body-md text-on-surface-variant">
            {distance === undefined ? t('destinationMap.shareForDistance') : t('destinationMap.distanceFromYou', { distance: formatDistance(distance, t) })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <UseLocationButton />
          <a href={directionsUrl(position, coords)} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-surface-container-low px-4 text-label-md text-secondary shadow-sm hover:bg-surface-container">
            <Icon name="directions" className="text-[18px]!" />{t('around.directions')}
          </a>
        </div>
      </div>
      <LocationMessages showFallback={false} />
      <AppMap
        label={t('destinationMap.label', { name })}
        destination={{ id: 'destination', position, title: name, icon: 'location_on', distanceKm: distance }}
        className="h-[340px] rounded-2xl border border-border/50"
      />
    </section>
  )
}
