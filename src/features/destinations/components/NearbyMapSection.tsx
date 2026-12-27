import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { AppMap } from '@/components/map/AppMap'
import { Icon } from '@/components/ui/Icon'
import { useUserLocation } from '@/features/location/context'
import { directionsUrl, formatDistance } from '@/features/location/geo'
import { LocationBar } from '@/features/location/LocationControls'
import { placeName } from '@/features/places/api/nearby'
import { categoryStyles, type PlaceCategory } from '@/features/places/categories'
import { PlacesNotice } from '@/features/places/components/PlacesNotice'
import { useNearbyPlaces } from '@/features/places/hooks/useNearbyPlaces'
import { paths } from '@/routes/paths'

const tabs = [
  { label: 'Hotels', category: 'hotel' },
  { label: 'Restaurants', category: 'dining' },
  { label: 'Attractions', category: 'landmark' },
  { label: 'Transport', category: 'transit' },
] as const

const categories: PlaceCategory[] = tabs.map((tab) => tab.category)
const radiusKm = 2

export function NearbyMapSection() {
  const { t, i18n } = useTranslation()
  const { coords, isDefault } = useUserLocation()
  const [active, setActive] = useState<(typeof tabs)[number]>(tabs[0])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const placesQuery = useNearbyPlaces(radiusKm, categories)

  const places = (placesQuery.data?.items ?? [])
    .filter((place) => place.category === active.category)
    .map((place) => ({
      ...place,
      title: placeName(place, i18n.language, t(`places.type.${place.category}`)),
      position: { latitude: place.latitude, longitude: place.longitude },
      icon: categoryStyles[place.category].icon,
    }))
  const selected = places.find((place) => place.id === selectedId)

  return (
    <section className="border-t border-gold/20 bg-[#ede6d6]/50 py-14 dark:bg-surface-container-low/60">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <header className="mx-auto mb-7 max-w-2xl text-center">
          <span className="mb-2 block text-label-sm uppercase tracking-[0.2em] text-gold">Live &amp; Nearby</span>
          <h2 className="mb-2 text-3xl font-bold text-ink">Explore Wonders Around You</h2>
          <p className="text-base leading-relaxed text-on-surface-variant">Find verified monuments, curated dining, and river docks wherever your journey leads.</p>
        </header>
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          {tabs.map((tab) => (
            <button key={tab.label} type="button" aria-pressed={active.label === tab.label} onClick={() => { setActive(tab); setSelectedId(null) }} className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${active.label === tab.label ? 'border-gold/40 bg-[#1e242b] text-white dark:bg-primary-container' : 'border-ink/10 bg-[#ede6d6] text-ink hover:border-gold dark:bg-surface-container'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <LocationBar />
          <AppMap
            label="Map of places near you"
            badge={t(isDefault ? 'location.defaultPin' : 'location.yourShort')}
            markers={places}
            selectedId={selectedId}
            onSelect={setSelectedId}
            radiusKm={radiusKm}
            className="h-[360px] rounded-2xl border border-gold/40 shadow-lg"
          />
          <PlacesNotice query={placesQuery} />

          {placesQuery.isSuccess && places.length === 0 && (
            <p className="rounded-xl bg-surface-container-lowest px-4 py-3 text-center text-sm text-on-surface-variant">{t('places.noneWithin', { radius: radiusKm })}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {places.slice(0, 5).map((place) => (
              <button key={place.id} type="button" aria-pressed={selectedId === place.id} onClick={() => setSelectedId(place.id)} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-ink shadow-sm transition ${selectedId === place.id ? 'bg-surface-container-lowest ring-2 ring-secondary' : 'bg-surface-container-lowest/80 hover:bg-surface-container-lowest'}`}>
                <Icon name={place.icon} className="text-[18px]! text-primary" />
                <span>{place.title} ({formatDistance(place.distanceKm, t)})</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3">
            {selected && (
              <p aria-live="polite" className="flex flex-wrap items-center justify-center gap-3 rounded-lg bg-surface-container-lowest/90 px-3 py-1.5 text-sm font-semibold text-ink">
                {selected.title}
                <a href={directionsUrl(selected.position, coords)} target="_blank" rel="noreferrer" className="text-secondary underline">{t('around.directions')}</a>
              </p>
            )}
            <Link to={paths.aroundMe} className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-[#ede6d6] px-6 py-2.5 text-xs font-semibold text-ink shadow-sm transition hover:border-gold hover:bg-[#faf7f0] dark:bg-surface-container dark:hover:bg-surface-container-high">
              Explore What&apos;s Nearby <Icon name="explore" className="text-[16px]!" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
