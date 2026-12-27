import type { TFunction } from 'i18next'

export interface Coords {
  latitude: number
  longitude: number
}

/** Central Luxor. Used, and labelled as a default, until the user shares a location. */
export const DEFAULT_LOCATION: Coords = { latitude: 25.6872, longitude: 32.6396 }

/** Accuracy (metres) above which the user is told the position is only approximate. */
export const LOW_ACCURACY_METERS = 1000

/** Straight-line (great-circle) distance in kilometres. */
export function distanceKm(a: Coords, b: Coords) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180
  const dLat = toRadians(b.latitude - a.latitude)
  const dLng = toRadians(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function formatDistance(km: number, t: TFunction) {
  return km < 1
    ? t('location.meters', { value: Math.max(10, Math.round(km * 100) * 10) })
    : t('location.kilometers', { value: km.toFixed(1) })
}

export function formatCoordinates({ latitude, longitude }: Coords) {
  return `${Math.abs(latitude).toFixed(4)}° ${latitude >= 0 ? 'N' : 'S'}, ${Math.abs(longitude).toFixed(4)}° ${longitude >= 0 ? 'E' : 'W'}`
}

/** Without an origin, Google Maps starts the route from the device's current position. */
export function directionsUrl(destination: Coords, origin?: Coords | null) {
  const from = origin ? `&origin=${origin.latitude},${origin.longitude}` : ''
  return `https://www.google.com/maps/dir/?api=1${from}&destination=${destination.latitude},${destination.longitude}`
}

/** Rough outline of Egypt, used to decide whether Egyptian emergency numbers apply. */
export function isInEgypt({ latitude, longitude }: Coords) {
  return latitude >= 22 && latitude <= 31.7 && longitude >= 24.7 && longitude <= (latitude < 25 ? 37 : 35)
}
