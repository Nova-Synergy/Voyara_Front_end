import L from 'leaflet'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './appMap.css'
import { Icon } from '@/components/ui/Icon'
import { useUserLocation } from '@/features/location/context'
import { directionsUrl, formatDistance, type Coords } from '@/features/location/geo'
import { cn } from '@/lib/cn'

export interface MapMarker {
  id: string
  position: Coords
  title: string
  icon: string
  distanceKm?: number
}

interface AppMapProps {
  /** Accessible name of the map region. */
  label: string
  /** Keeps the map centred on a fixed place; the user is added as a second marker. */
  destination?: MapMarker
  markers?: MapMarker[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  /** Draws a search-radius circle and zooms to it. */
  radiusKm?: number
  /** Zooms so that every marker is visible. Ignored when `radiusKm` is set. */
  fitMarkers?: boolean
  badge?: string
  className?: string
}

const DEFAULT_ZOOM = 14

const pinStyles = {
  user: 'bg-primary-container text-white ring-4 ring-surface-container-lowest',
  place: 'bg-surface-container-lowest text-primary ring-1 ring-black/10',
  selected: 'bg-secondary text-white ring-4 ring-surface-container-lowest dark:bg-[#0e7476]',
}

const icons = new Map<string, L.DivIcon>()

function pin(icon: string, style: keyof typeof pinStyles) {
  const key = `${icon}:${style}`
  let cached = icons.get(key)
  if (!cached) {
    // Only constant icon names reach this HTML; place names are rendered by React in the popup.
    cached = L.divIcon({
      className: '',
      html: `<span class="flex size-8 items-center justify-center rounded-full shadow-lg ${pinStyles[style]}"><span class="material-symbols-outlined text-[18px]!">${icon}</span></span>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -18],
    })
    icons.set(key, cached)
  }
  return cached
}

/** MapContainer only reads `center` on first mount, so later changes are applied here. */
function Recenter({ latitude, longitude, radiusKm, fitKey, request }: Coords & { radiusKm?: number; fitKey: string; request: number }) {
  const map = useMap()

  useEffect(() => {
    const center = L.latLng(latitude, longitude)
    if (radiusKm) {
      map.flyToBounds(center.toBounds(radiusKm * 2000), { padding: [16, 16], duration: 0.8 })
    } else if (fitKey) {
      const points = fitKey.split(';').map((point) => point.split(',').map(Number) as [number, number])
      map.flyToBounds(L.latLngBounds([center, ...points]), { padding: [32, 32], maxZoom: 15, duration: 0.8 })
    } else {
      map.flyTo(center, DEFAULT_ZOOM, { duration: 0.8 })
    }
  }, [map, latitude, longitude, radiusKm, fitKey, request])

  return null
}

function PanTo({ latitude, longitude }: Coords) {
  const map = useMap()
  useEffect(() => {
    map.panTo([latitude, longitude])
  }, [map, latitude, longitude])
  return null
}

/** The one map used across the site. It follows the shared user location. */
export function AppMap({ label, destination, markers = [], selectedId, onSelect, radiusKm, fitMarkers, badge, className }: AppMapProps) {
  const { t } = useTranslation()
  const { coords, accuracy, center } = useUserLocation()
  const [recenterRequest, setRecenterRequest] = useState(0)

  const focus = destination?.position ?? center
  const focusLatLng: [number, number] = [focus.latitude, focus.longitude]
  const fitKey = fitMarkers ? markers.map(({ position }) => `${position.latitude},${position.longitude}`).join(';') : ''
  const selected = markers.find((marker) => marker.id === selectedId)

  function popup(title: string, position: Coords, distance?: number) {
    return (
      <Popup>
        <div dir="auto" className="flex flex-col gap-1">
          <strong>{title}</strong>
          {distance !== undefined && <span>{formatDistance(distance, t)}</span>}
          <a href={directionsUrl(position, coords)} target="_blank" rel="noreferrer">{t('around.directions')}</a>
        </div>
      </Popup>
    )
  }

  return (
    // Leaflet expects a left-to-right container even on Arabic pages; `isolate` keeps its z-indexes inside.
    <div role="region" aria-label={label} dir="ltr" className={cn('voyara-map relative isolate overflow-hidden', className)}>
      <MapContainer center={focusLatLng} zoom={DEFAULT_ZOOM} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        <Recenter latitude={focus.latitude} longitude={focus.longitude} radiusKm={radiusKm} fitKey={fitKey} request={recenterRequest} />
        {selected && <PanTo latitude={selected.position.latitude} longitude={selected.position.longitude} />}

        {radiusKm && (
          <Circle center={focusLatLng} radius={radiusKm * 1000} interactive={false} pathOptions={{ color: '#c1502e', weight: 2, dashArray: '8 8', fillOpacity: 0.04 }} />
        )}

        {coords && accuracy !== null && (
          <Circle center={[coords.latitude, coords.longitude]} radius={accuracy} interactive={false} pathOptions={{ color: '#0e696b', weight: 1, fillOpacity: 0.12 }} />
        )}

        {coords && (
          <Marker position={[coords.latitude, coords.longitude]} icon={pin('person_pin_circle', 'user')} title={t('location.youAreHere')} zIndexOffset={1000}>
            <Popup><div dir="auto">{t('location.youAreHere')}</div></Popup>
          </Marker>
        )}
        {!coords && !destination && (
          <Marker position={focusLatLng} icon={pin('location_city', 'user')} title={t('location.defaultPin')} zIndexOffset={1000}>
            <Popup><div dir="auto">{t('location.defaultPin')}</div></Popup>
          </Marker>
        )}

        {destination && (
          <Marker position={focusLatLng} icon={pin(destination.icon, 'selected')} title={destination.title}>
            {popup(destination.title, destination.position, destination.distanceKm)}
          </Marker>
        )}

        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.position.latitude, marker.position.longitude]}
            icon={pin(marker.icon, marker.id === selectedId ? 'selected' : 'place')}
            title={marker.title}
            // Above the user marker, so a selected place right next to the user is not hidden.
            zIndexOffset={marker.id === selectedId ? 2000 : 0}
            eventHandlers={{ click: () => onSelect?.(marker.id) }}
          >
            {popup(marker.title, marker.position, marker.distanceKm)}
          </Marker>
        ))}
      </MapContainer>

      {badge && (
        <span dir="auto" className="pointer-events-none absolute right-3 top-3 z-[1000] rounded-xl bg-surface-container-lowest/90 px-3 py-2 text-label-sm font-bold text-on-surface shadow-md">
          {badge}
        </span>
      )}
      <button
        type="button"
        onClick={() => setRecenterRequest((value) => value + 1)}
        aria-label={t('location.recenter')}
        title={t('location.recenter')}
        className="absolute bottom-3 start-3 z-[1000] flex size-10 items-center justify-center rounded-xl bg-surface-container-lowest/95 text-secondary shadow-md hover:bg-surface-container-lowest"
      >
        <Icon name="near_me" />
      </button>
    </div>
  )
}
