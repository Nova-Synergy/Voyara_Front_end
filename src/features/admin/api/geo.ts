import { api } from '@/api/client'

/** CityResponse from GET /admin/cities. The API identifies a city by id and coordinates only (no name). */
export interface AdminCity {
  id: string
  countryId: number
  latitude: number
  longitude: number
  isActive: boolean
}

/** The cities the admin forms offer. The API has no city names, so a city is recognised by its coordinates. */
const KNOWN_CITIES = [
  { slug: 'cairo', name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
  { slug: 'alexandria', name: 'Alexandria', latitude: 31.2001, longitude: 29.9187 },
  { slug: 'luxor', name: 'Luxor', latitude: 25.6872, longitude: 32.6396 },
  { slug: 'aswan', name: 'Aswan', latitude: 24.0889, longitude: 32.8998 },
  { slug: 'redSea', name: 'Red Sea & South Sinai', latitude: 27.2579, longitude: 33.8116 },
] as const

export type KnownCitySlug = (typeof KNOWN_CITIES)[number]['slug']

/** Within about 110 km counts as the same city. */
const MATCH_DEGREES = 1

export function citySlugOf(city: Pick<AdminCity, 'latitude' | 'longitude'>): KnownCitySlug | null {
  let best: { slug: KnownCitySlug; distance: number } | null = null
  for (const known of KNOWN_CITIES) {
    const distance = Math.hypot(known.latitude - city.latitude, known.longitude - city.longitude)
    if (distance <= MATCH_DEGREES && (best === null || distance < best.distance)) best = { slug: known.slug, distance }
  }
  return best?.slug ?? null
}

export function cityNameOf(slug: string): string {
  return KNOWN_CITIES.find((known) => known.slug === slug)?.name ?? slug
}

/** The known city whose display name is `name`, for scope targets chosen in the rule form. */
export function citySlugByName(name: string): KnownCitySlug | undefined {
  return KNOWN_CITIES.find((known) => known.name === name)?.slug
}

export async function loadCities(): Promise<AdminCity[]> {
  const { data } = await api.get<AdminCity[] | { items: AdminCity[] }>('/admin/cities')
  return Array.isArray(data) ? data : data.items
}

/** City id by known slug, for the cities that exist in the database. */
export function cityIdOf(cities: AdminCity[], slug: string): string | undefined {
  const known = KNOWN_CITIES.find((item) => item.slug === slug)
  if (!known) return undefined
  // Several cities can be near the same known one, so take the closest
  const distance = (city: AdminCity) => Math.hypot(known.latitude - city.latitude, known.longitude - city.longitude)
  return cities.filter((city) => citySlugOf(city) === slug).sort((a, b) => distance(a) - distance(b))[0]?.id
}
