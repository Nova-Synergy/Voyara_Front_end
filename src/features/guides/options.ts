import type { AdminGuideFilters, GuideCategory, GuideFilters, GuideSort, GuideStatus, PriceRange, RatingFilter } from './types'

export const guideCategories: GuideCategory[] = ['guide', 'translator', 'driver', 'photographer', 'assistant']
/**
 * Egyptian tourist cities, grouped by region. The API identifies a city by id only, so `key` is the number
 * at the end of its id in the backend file SeedData/Geography/cities.json.
 * The labels are in the locale files under guides.cities and guides.regions.
 */
export const guideCityGroups: ReadonlyArray<{ region: string; cities: ReadonlyArray<readonly [slug: string, key: number]> }> = [
  { region: 'north', cities: [['cairo', 1], ['alexandria', 5], ['el-alamein', 6], ['marsa-matrouh', 7], ['rosetta', 8], ['port-said', 9], ['ismailia', 10]] },
  { region: 'upper', cities: [['luxor', 2], ['aswan', 11], ['abu-simbel', 12], ['qena', 13], ['sohag', 14], ['minya', 15]] },
  { region: 'redSea', cities: [['hurghada', 16], ['el-gouna', 17], ['safaga', 18], ['marsa-alam', 19], ['ain-sokhna', 20], ['sharm-el-sheikh', 21], ['dahab', 22], ['nuweiba', 23], ['taba', 24], ['saint-catherine', 25]] },
  { region: 'oases', cities: [['fayoum', 26], ['siwa', 27], ['bahariya', 28], ['dakhla', 29], ['kharga', 30]] },
]

const guideCities = guideCityGroups.flatMap((group) => group.cities.map(([slug, key]) => ({ slug, id: `11000000-0000-4000-8000-${String(key).padStart(12, '0')}` })))

/** City id the API expects, or undefined for "all" */
export const guideCityId = (slug: string) => guideCities.find((city) => city.slug === slug)?.id
/** Slug of the city with this API id */
export const guideCitySlug = (id: string | undefined) => guideCities.find((city) => city.id === id?.toLowerCase())?.slug

/** Destination slugs */
export const destinations: string[] = guideCities.map((city) => city.slug)
export const languageCodes = ['ar', 'en']
export const priceRanges: PriceRange[] = ['all', 'budget', 'standard', 'premium']
export const ratingFilters: RatingFilter[] = ['all', '4.8', '4.5', 'top']
export const sortOptions: GuideSort[] = ['recommended', 'rating', 'priceLow', 'priceHigh']
export const guideStatuses: GuideStatus[] = ['approved', 'pending', 'suspended', 'rejected']

export const defaultGuideFilters: GuideFilters = { category: 'all', city: 'all', language: 'any', price: 'all', rating: 'all', sort: 'recommended', page: 1 }
export const defaultAdminFilters: AdminGuideFilters = { q: '', status: 'all', city: 'all', language: 'all', page: 1 }

/** Keeps a value read from the address bar only if it is one of the allowed ones */
const pick = <T extends string>(value: string | null, allowed: readonly T[], fallback: T): T => (allowed as readonly string[]).includes(value ?? '') ? (value as T) : fallback
const pageOf = (value: string | null) => Math.max(1, Math.floor(Number(value)) || 1)

export function parseGuideFilters(params: URLSearchParams): GuideFilters {
  const d = defaultGuideFilters
  return {
    // This version lists tour guides only, so there is no category to read from the address
    category: d.category,
    city: pick(params.get('city'), ['all', ...destinations], d.city),
    language: pick(params.get('language'), ['any', ...languageCodes], d.language),
    price: pick(params.get('price'), priceRanges, d.price),
    rating: pick(params.get('rating'), ratingFilters, d.rating),
    sort: pick(params.get('sort'), sortOptions, d.sort),
    page: pageOf(params.get('page')),
  }
}

export function parseAdminFilters(params: URLSearchParams): AdminGuideFilters {
  const d = defaultAdminFilters
  return {
    q: params.get('q') ?? d.q,
    status: pick(params.get('status'), ['all', ...guideStatuses], d.status),
    city: pick(params.get('city'), ['all', ...destinations], d.city),
    language: pick(params.get('language'), ['all', ...languageCodes], d.language),
    page: pageOf(params.get('page')),
  }
}

/** Writes only the values that differ from the defaults, so the address stays short */
export function toSearchParams<T extends object>(filters: T, defaults: T): URLSearchParams {
  const params = new URLSearchParams()
  for (const key of Object.keys(filters) as Array<keyof T>) {
    if (filters[key] !== defaults[key]) params.set(String(key), String(filters[key]))
  }
  return params
}
