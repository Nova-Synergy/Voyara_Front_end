import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'

type PlaceCategory = 'police' | 'pharmacy' | 'dining' | 'landmark' | 'transit' | 'money'

type NearbyPlace = {
  id: string
  category: PlaceCategory
  name: string
  distance: number
  walkMinutes: number
  icon: string
  position: { left: string; top: string }
  tone: string
}

const places: NearbyPlace[] = [
  {
    id: 'police',
    category: 'police',
    name: 'Tourist Police Desk',
    distance: 0.18,
    walkMinutes: 2,
    icon: 'local_police',
    position: { left: '56%', top: '39%' },
    tone: 'bg-primary-fixed text-primary',
  },
  {
    id: 'pharmacy',
    category: 'pharmacy',
    name: 'Al-Nile Pharmacy',
    distance: 0.32,
    walkMinutes: 4,
    icon: 'medical_services',
    position: { left: '66%', top: '58%' },
    tone: 'bg-tertiary-fixed text-tertiary',
  },
  {
    id: 'terraces',
    category: 'dining',
    name: 'The Terraces',
    distance: 0.45,
    walkMinutes: 6,
    icon: 'restaurant',
    position: { left: '39%', top: '34%' },
    tone: 'bg-secondary-container text-on-secondary-container',
  },
  {
    id: 'temple',
    category: 'landmark',
    name: 'Luxor Temple',
    distance: 0.65,
    walkMinutes: 8,
    icon: 'temple_hindu',
    position: { left: '45%', top: '81%' },
    tone: 'bg-primary-fixed text-primary',
  },
  {
    id: 'dock',
    category: 'transit',
    name: 'Corniche Felucca Dock',
    distance: 0.8,
    walkMinutes: 10,
    icon: 'directions_boat',
    position: { left: '29%', top: '67%' },
    tone: 'bg-secondary-container text-on-secondary-container',
  },
  {
    id: 'atm',
    category: 'money',
    name: 'Banque Misr ATM',
    distance: 1.1,
    walkMinutes: 14,
    icon: 'local_atm',
    position: { left: '76%', top: '76%' },
    tone: 'bg-surface-container-high text-on-surface',
  },
]

const categoryKeys: PlaceCategory[] = ['police', 'pharmacy', 'dining', 'landmark', 'transit', 'money']
const radiusOptions = [1, 2, 5]
const defaultCoordinates = { latitude: 25.6872, longitude: 32.6396 }

function formatCoordinates(latitude: number, longitude: number) {
  const latDirection = latitude >= 0 ? 'N' : 'S'
  const lngDirection = longitude >= 0 ? 'E' : 'W'
  return `${Math.abs(latitude).toFixed(4)}° ${latDirection}, ${Math.abs(longitude).toFixed(4)}° ${lngDirection}`
}

export function AroundMePage() {
  const { t } = useTranslation()
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all')
  const [radius, setRadius] = useState(2)
  const [search, setSearch] = useState('')
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [isLocating, setIsLocating] = useState(false)
  const [coordinates, setCoordinates] = useState(defaultCoordinates)
  const [locationMessage, setLocationMessage] = useState('')

  const query = search.trim().toLocaleLowerCase()
  function matchesSearch(place: NearbyPlace) {
    return !query || [
      t(`around.places.${place.name}.name`),
      t(`around.places.${place.name}.description`),
      t(`around.places.${place.name}.status`),
      t(`around.places.${place.name}.detail`),
      t(`around.categories.${place.category}`),
    ].some((value) => value.toLocaleLowerCase().includes(query))
  }

  const radiusPlaces = places.filter((place) => place.distance <= radius && matchesSearch(place))
  const visiblePlaces = radiusPlaces.filter((place) => category === 'all' || place.category === category)

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocationMessage(t('around.locationUnsupported'))
      return
    }

    setLocationMessage('')
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ latitude: coords.latitude, longitude: coords.longitude })
        setIsLocating(false)
      },
      (error) => {
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? t('around.locationDenied')
            : error.code === error.TIMEOUT
              ? t('around.locationTimeout')
              : t('around.locationFailed'),
        )
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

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
          <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">{t('around.demoRadar')}</span>
          <span className="text-code-sm font-semibold text-secondary">{formatCoordinates(coordinates.latitude, coordinates.longitude)}</span>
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
          <button
            type="button"
            onClick={useMyLocation}
            disabled={isLocating}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary-container px-4 text-label-md text-on-primary shadow-sm transition hover:bg-primary disabled:cursor-wait disabled:opacity-70"
          >
            <Icon name={isLocating ? 'progress_activity' : 'my_location'} className={`text-[18px]! ${isLocating ? 'animate-spin' : ''}`} />
            {isLocating ? t('around.locating') : t('around.useLocation')}
          </button>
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

      {locationMessage && <p role="alert" className="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container">{locationMessage}</p>}

      <div className="flex items-start gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest/70 px-4 py-3 text-body-md text-on-surface-variant">
        <Icon name="info" className="mt-0.5 text-[18px]! text-secondary" />
        <p>{t('around.sampleNotice')}</p>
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
          {t('around.categories.all', { count: radiusPlaces.length })}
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
              <Icon name={key === 'police' ? 'local_police' : key === 'pharmacy' ? 'medical_services' : key === 'dining' ? 'restaurant' : key === 'landmark' ? 'temple_hindu' : key === 'transit' ? 'directions_boat' : 'local_atm'} className="text-[16px]! text-primary" />
              {t(`around.categories.${key}`)} ({count})
            </button>
          )
        })}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <section aria-label={t('around.mapLabel')} className="relative h-[440px] overflow-hidden rounded-2xl border border-border/50 bg-[#f7f1e7] shadow-sm dark:bg-[#1a1d1c] sm:h-[540px] lg:sticky lg:top-20 lg:col-span-7 lg:h-[680px]">
          <div className="absolute inset-3 z-10 flex items-start justify-between gap-2">
            <div className="rounded-xl bg-surface-container-lowest/90 px-3 py-2 text-label-sm font-bold text-on-surface shadow-md backdrop-blur">
              <span className="me-1.5 inline-block size-2 rounded-full bg-secondary" />{t('around.mapRegion')}
            </div>
            <div className="flex gap-1 rounded-xl bg-surface-container-lowest/90 p-1 shadow-md backdrop-blur">
              <button type="button" aria-label={t('around.zoomIn')} disabled={zoom >= 1.5} onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))} className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-container disabled:opacity-40">
                <Icon name="add" />
              </button>
              <button type="button" aria-label={t('around.zoomOut')} disabled={zoom <= 0.8} onClick={() => setZoom((value) => Math.max(0.8, value - 0.1))} className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-container disabled:opacity-40">
                <Icon name="remove" />
              </button>
            </div>
          </div>

          <div className="absolute inset-0 origin-center transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
            <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 800 1000">
              <defs>
                <pattern id="around-map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" className="stroke-[#e6dcce] dark:stroke-[#2c2a27]" strokeWidth="1" />
                </pattern>
                <linearGradient id="around-nile" x1="0%" x2="100%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#146c6e" stopOpacity=".28" />
                  <stop offset="100%" stopColor="#0e4c4e" stopOpacity=".45" />
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#around-map-grid)" />
              <path d="M 120 0 C 180 200 240 320 210 500 C 180 680 260 840 310 1000 L 160 1000 C 100 850 40 700 80 500 C 110 350 40 200 10 0 Z" fill="url(#around-nile)" />
              <path d="M 230 0 C 270 210 320 330 290 510 C 260 690 330 850 380 1000" fill="none" className="stroke-[#dec0b8] dark:stroke-[#3e3630]" strokeWidth="6" />
              <path d="M 230 0 C 270 210 320 330 290 510 C 260 690 330 850 380 1000" fill="none" className="stroke-[#fffaf5] dark:stroke-[#26211d]" strokeWidth="2" />
              <path d="M 280 220 L 780 260 M 270 410 L 790 440 M 285 580 L 800 620 M 340 780 L 800 790 M 450 100 L 490 950 M 630 80 L 670 950" fill="none" className="stroke-[#e5d9cb] dark:stroke-[#2f2b27]" strokeWidth="3" />
              <circle cx="430" cy="520" r="280" fill="#c1502e" fillOpacity=".035" stroke="#c1502e" strokeDasharray="8 8" strokeOpacity=".35" strokeWidth="2" />
              <circle cx="430" cy="520" r="140" fill="#c1502e" fillOpacity=".035" stroke="#c1502e" strokeOpacity=".35" strokeWidth="2" />
            </svg>

            <div className="absolute left-[54%] top-[52%] z-10 -translate-x-1/2 -translate-y-1/2 text-center">
              <span className="relative mx-auto flex size-8">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-50" />
                <span className="relative flex size-8 items-center justify-center rounded-full bg-primary-container text-white ring-4 ring-surface-container-lowest">
                  <Icon name="person_pin_circle" className="text-[17px]!" />
                </span>
              </span>
              <span className="mt-1 inline-block whitespace-nowrap rounded-full bg-surface-container-lowest px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-on-surface shadow">Luxor area</span>
            </div>

            {visiblePlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                aria-label={t('around.mapPin', { name: t(`around.places.${place.name}.name`), distance: place.distance })}
                aria-pressed={selectedPlace === place.id}
                onClick={() => setSelectedPlace(place.id)}
                style={place.position}
                className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-xl bg-surface-container-lowest px-2 py-1.5 text-start shadow-md transition hover:scale-105 ${selectedPlace === place.id ? 'ring-2 ring-primary' : ''}`}
              >
                <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${place.tone}`}><Icon name={place.icon} className="text-[16px]!" /></span>
                <span className="hidden min-w-0 flex-col sm:flex">
                  <span className="whitespace-nowrap text-label-sm leading-tight text-on-surface">{t(`around.places.${place.name}.name`)}</span>
                  <span className="whitespace-nowrap text-[10px] text-primary">{t('around.distance', { distance: place.distance })}</span>
                </span>
              </button>
            ))}
            <span aria-hidden="true" className="absolute left-[18%] top-[43%] -rotate-75 text-label-md font-extrabold uppercase tracking-[0.2em] text-secondary/60">River Nile · النيل</span>
          </div>

          <div className="absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-surface-container-lowest/95 px-3 py-2 text-label-sm text-on-surface shadow-md backdrop-blur">
              <Icon name="info" className="text-[18px]! text-secondary" />
              <span>{t('around.mapDisclaimer')}</span>
            </div>
            <button type="button" onClick={() => setSelectedPlace(null)} className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest/95 text-secondary shadow-md hover:bg-surface-container-lowest" aria-label={t('around.clearSelection')}>
              <Icon name="near_me" />
            </button>
          </div>
        </section>

        <section aria-labelledby="nearby-heading" className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 id="nearby-heading" className="text-headline-sm text-on-surface">{t('around.nearest')}</h2>
              <span className="rounded-md bg-surface-container-high px-2 py-0.5 text-code-sm text-on-surface-variant">{t('around.results', { count: visiblePlaces.length })}</span>
            </div>
            <span className="text-label-sm text-on-surface-variant">{t('around.sortedByWalk')}</span>
          </div>

          {visiblePlaces.length === 0 ? (
            <div className="rounded-2xl border border-border/50 bg-surface-container-lowest p-8 text-center shadow-sm">
              <Icon name="location_off" className="text-[40px]! text-outline" />
              <h3 className="mt-2 text-headline-sm text-on-surface">{t('around.emptyTitle')}</h3>
              <p className="mt-1 text-body-md text-on-surface-variant">{t('around.emptyDescription')}</p>
              <button type="button" onClick={() => { setCategory('all'); setRadius(2); setSearch('') }} className="mt-4 rounded-lg bg-primary-container px-4 py-2 text-label-md text-on-primary hover:bg-primary">{t('around.resetFilters')}</button>
            </div>
          ) : visiblePlaces.map((place) => (
            <article
              key={place.id}
              className={`flex flex-col gap-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md ${selectedPlace === place.id ? 'ring-2 ring-primary/40' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${place.tone}`}><Icon name={place.icon} className="text-[22px]!" /></span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold leading-tight text-on-surface">{t(`around.places.${place.name}.name`)}</h3>
                    <p className="mt-1 text-label-sm font-bold text-primary">{t('around.walkDistance', { distance: place.distance, minutes: place.walkMinutes })}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-surface-container-low px-2.5 py-1 text-[11px] font-bold text-on-surface-variant">{t(`around.places.${place.name}.status`)}</span>
              </div>
              <p className="ps-[52px] text-body-md text-on-surface-variant">{t(`around.places.${place.name}.description`)}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 ps-[52px]">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-secondary">
                  <Icon name="verified" className="text-[16px]!" />{t(`around.places.${place.name}.detail`)}
                </span>
                <div className="flex items-center gap-2">
                  {place.id === 'police' && (
                    <a href="tel:126" onClick={(event) => event.stopPropagation()} className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md text-primary hover:bg-surface-container">
                      <Icon name="call" className="text-[16px]!" />{t('around.call')}
                    </a>
                  )}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t(`around.places.${place.name}.name`)}, Luxor, Egypt`)}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary transition hover:bg-primary"
                  >
                    <Icon name="directions_walk" className="text-[16px]!" />{t('around.directions')}
                  </a>
                </div>
              </div>
            </article>
          ))}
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
