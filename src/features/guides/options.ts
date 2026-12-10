import type { AdminGuideFilters, GuideCategory, GuideFilters, GuideSort, GuideStatus, PriceRange, RatingFilter } from './types'

export const guideCategories: GuideCategory[] = ['guide', 'translator', 'driver', 'photographer', 'assistant']
/** Destination slugs. The labels are in the locale files under guides.cities. */
export const destinations = ['luxor', 'cairo', 'aswan', 'alexandria', 'red-sea']
export const languageCodes = ['en', 'ar', 'fr', 'de', 'es', 'it']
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
    category: pick(params.get('category'), ['all', ...guideCategories], d.category),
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
