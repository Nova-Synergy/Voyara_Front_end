import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { AppMap } from '@/components/map/AppMap'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { useUserLocation } from '@/features/location/context'
import { directionsUrl, formatCoordinates, formatDistance, isInEgypt } from '@/features/location/geo'
import { LocationMessages, UseLocationButton } from '@/features/location/LocationControls'
import { placeName } from '@/features/places/api/nearby'
import { categoryStyles, type PlaceCategory } from '@/features/places/categories'
import { PlacesNotice } from '@/features/places/components/PlacesNotice'
import { useNearbyPlaces } from '@/features/places/hooks/useNearbyPlaces'
import { paths } from '@/routes/paths'

const categoryKeys: PlaceCategory[] = ['police', 'pharmacy', 'dining', 'landmark', 'transit', 'money']
const radiusOptions = [1, 2, 5]

export function AroundMePage() {
  const { t, i18n } = useTranslation()
  const { coords, center, isDefault } = useUserLocation()
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all')
  const [radius, setRadius] = useState(2)
  const [search, setSearch] = useState('')
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null)
  const placesQuery = useNearbyPlaces(radius, categoryKeys)

  const query = search.trim().toLocaleLowerCase()
  const places = (placesQuery.data?.items ?? []).map((place) => ({
    ...place,
    title: placeName(place, i18n.language, t(`places.type.${place.category}`)),
  }))
  const radiusPlaces = places.filter((place) => !query || [
    place.title,
    place.name,
    place.address,
    t(`around.categories.${place.category}`),
    t(`places.type.${place.category}`),
  ].some((value) => value?.toLocaleLowerCase().includes(query)))
  const visiblePlaces = radiusPlaces.filter((place) => category === 'all' || place.category === category)

  const truncated = placesQuery.data?.truncatedCategories ?? []
  const countLabel = (count: number, more: boolean) => (more ? `${count}+` : `${count}`)

  return (
    <div className="space-y-5">
      <PageBackground />

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <nav aria-label={t('around.breadcrumbLabel')} className="flex items-center gap-2 text-label-sm text-on-surface-variant">
          <Link to={paths.home} className="inline-flex items-center gap-1 hover:text-primary">
            <Icon name="home" className="text-[16px]!" />{t('nav.home')}
          </Link>
          <span aria-hidden="true" className="text-outline">/</span>
          <span aria-current="page" className="font-bold text-primary">{t('around.title')}</span>
        </nav>
        <div className="inline-flex items-center gap-2 self-start rounded-full bg-surface-container-high px-3 py-1 sm:self-auto">
          <span aria-hidden="true" className="relative size-2 rounded-full bg-secondary">
            <span className="absolute inset-0 animate-ping rounded-full bg-secondary opacity-50" />
          </span>
          <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">{t(isDefault ? 'location.defaultShort' : 'location.yourShort')}</span>
          <span dir="ltr" className="text-code-sm font-semibold text-secondary">{formatCoordinates(center)}</span>
        </div>
      </div>

      <header className="flex flex-col justify-between gap-5 rounded-2xl bg-surface-container-low p-5 shadow-sm md:p-6 lg:flex-row lg:items-end">
        <div className="flex max-w-2xl flex-col gap-1">
          <p className="inline-flex items-center gap-2 text-label-md font-bold text-primary">
            <Icon name="radar" className="text-[20px]!" />{t('around.kicker')}
          </p>
          <h1 className="text-headline-lg tracking-tight text-on-surface">{t('around.heading')}</h1>
          <p className="text-body-md text-on-surface-variant">{t('around.description')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <UseLocationButton />
          <label className="flex h-11 items-center gap-2 rounded-xl border border-border/50 bg-surface-container-lowest px-3 shadow-sm">
            <Icon name="explore" className="text-[18px]! text-secondary" />
            <span className="sr-only">{t('around.radius')}</span>
            <select
              value={radius}
              onChange={(event) => setRadius(Number(event.target.value))}
              className="cursor-pointer bg-transparent text-label-md text-on-surface outline-none"
            >
              {radiusOptions.map((option) => (
                <option key={option} value={option}>{t('around.withinRadius', { radius: option })}</option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <LocationMessages />

      <div className="flex items-start gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest/70 px-4 py-3 text-body-md text-on-surface-variant">
        <Icon name="info" className="mt-0.5 text-[18px]! text-secondary" />
        <p>{isDefault ? `${t('location.defaultLabel')}. ${t('places.sourceNote')}` : t('places.sourceNote')}</p>
      </div>

      <label className="relative block">
        <span className="sr-only">{t('around.searchLabel')}</span>
        <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[20px]! text-outline" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('around.searchPlaceholder')}
          className="h-12 w-full rounded-xl border border-border/50 bg-surface-container-lowest ps-12 pe-4 text-body-md text-on-surface shadow-sm outline-none transition placeholder:text-outline focus:ring-2 focus:ring-primary/40"
        />
      </label>

      <div className="flex gap-2 overflow-x-auto py-1">
        <button
          type="button"
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-label-md transition ${category === 'all' ? 'bg-primary-container text-on-primary shadow-sm' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'}`}
        >
          <Icon name="travel_explore" className="text-[16px]!" />
          {t('around.categories.all', { count: countLabel(radiusPlaces.length, truncated.length > 0) })}
        </button>
        {categoryKeys.map((key) => {
          const count = radiusPlaces.filter((place) => place.category === key).length
          return (
            <button
              key={key}
              type="button"
              aria-pressed={category === key}
              onClick={() => setCategory(category === key ? 'all' : key)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-label-md transition ${category === key ? 'bg-primary-container text-on-primary shadow-sm' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'}`}
            >
              <Icon name={categoryStyles[key].icon} className={`text-[16px]! ${category === key ? '' : 'text-primary'}`} />
              {t(`around.categories.${key}`)} ({countLabel(count, truncated.includes(key))})
            </button>
          )
        })}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <AppMap
          label={t('around.mapLabel')}
          badge={t(isDefault ? 'location.defaultPin' : 'location.yourShort')}
          radiusKm={radius}
          selectedId={selectedPlace}
          onSelect={setSelectedPlace}
          markers={visiblePlaces.map((place) => ({
            id: place.id,
            position: { latitude: place.latitude, longitude: place.longitude },
            title: place.title,
            icon: categoryStyles[place.category].icon,
            distanceKm: place.distanceKm,
          }))}
          className="h-[440px] rounded-2xl border border-border/50 shadow-sm sm:h-[540px] lg:sticky lg:top-20 lg:col-span-7 lg:h-[680px]"
        />

        <section aria-labelledby="nearby-heading" className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 id="nearby-heading" className="text-headline-sm text-on-surface">{t('around.nearest')}</h2>
              <span className="rounded-md bg-surface-container-high px-2 py-0.5 text-code-sm text-on-surface-variant">{t('around.results', { count: visiblePlaces.length })}</span>
            </div>
            <span className="text-label-sm text-on-surface-variant">{t('around.sortedByDistance')}</span>
          </div>

          <PlacesNotice query={placesQuery} />

          {placesQuery.isSuccess && visiblePlaces.length === 0 ? (
            <div className="rounded-2xl border border-border/50 bg-surface-container-lowest p-8 text-center shadow-sm">
              <Icon name="location_off" className="text-[40px]! text-outline" />
              <h3 className="mt-2 text-headline-sm text-on-surface">{t('around.emptyTitle')}</h3>
              <p className="mt-1 text-body-md text-on-surface-variant">{t('around.emptyDescription')}</p>
              <button type="button" onClick={() => { setCategory('all'); setRadius(5); setSearch('') }} className="mt-4 rounded-lg bg-primary-container px-4 py-2 text-label-md text-on-primary hover:bg-primary">{t('around.resetFilters')}</button>
            </div>
          ) : visiblePlaces.map((place) => {
            const position = { latitude: place.latitude, longitude: place.longitude }
            const phone = place.phone?.split(';')[0].trim()
            // 126 is Egypt's Tourist Police line, so it is only offered for police inside Egypt.
            const emergencyNumber = !phone && place.category === 'police' && isInEgypt(position)
            return (
              <article
                key={place.id}
                className={`flex flex-col gap-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md ${selectedPlace === place.id ? 'ring-2 ring-primary/40' : ''}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${categoryStyles[place.category].tone}`}><Icon name={categoryStyles[place.category].icon} className="text-[22px]!" /></span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold leading-tight text-on-surface">
                      <button type="button" aria-pressed={selectedPlace === place.id} onClick={() => setSelectedPlace(place.id)} className="text-start hover:text-primary">{place.title}</button>
                    </h3>
                    <p className="mt-1 text-label-sm font-bold text-primary">{t(`places.type.${place.category}`)} · {formatDistance(place.distanceKm, t)}</p>
                  </div>
                </div>
                {(place.address || place.openingHours) && (
                  <div className="space-y-1 ps-[52px] text-body-md text-on-surface-variant">
                    {place.address && <p dir="auto">{place.address}</p>}
                    {place.openingHours && <p>{t('places.hours')}: <span dir="ltr">{place.openingHours}</span></p>}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {place.destinationId && (
                    <Link to={paths.destinationDetails.replace(':id', place.destinationId)} className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md text-secondary hover:bg-surface-container">
                      <Icon name="info" className="text-[16px]!" />{t('places.details')}
                    </Link>
                  )}
                  {(phone || emergencyNumber) && (
                    <a href={`tel:${phone ? phone.replace(/[^0-9+]/g, '') : '126'}`} className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md text-primary hover:bg-surface-container">
                      <Icon name="call" className="text-[16px]!" />{emergencyNumber ? t('around.call') : t('places.call')}
                    </a>
                  )}
                  <a
                    href={directionsUrl(position, coords)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary transition hover:bg-primary"
                  >
                    <Icon name="directions" className="text-[16px]!" />{t('around.directions')}
                  </a>
                </div>
              </article>
            )
          })}
        </section>
      </div>

      <aside className="flex flex-col items-start gap-3 rounded-2xl bg-surface-container-high p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-on-secondary dark:bg-[#0e7476]"><Icon name="shield" className="text-[24px]!" /></span>
          <div>
            <h2 className="text-headline-sm text-on-surface">{t('around.safetyTitle')}</h2>
            <p className="text-body-md text-on-surface-variant">{t('around.safetyDescription')}</p>
          </div>
        </div>
        <a href="tel:126" className="shrink-0 rounded-xl bg-surface-container-lowest px-4 py-2.5 text-label-md text-on-surface shadow-sm transition hover:bg-surface">{t('around.safetyLink')}</a>
      </aside>
    </div>
  )
}
