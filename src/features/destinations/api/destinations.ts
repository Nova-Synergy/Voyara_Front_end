import { api } from '@/api/client'
import { type BackendPagedResult, normalizePagedResult } from '@/api/responses'
import type { PagedResult } from '@/types/common'

export interface DestinationFilters {
  searchTerm?: string
  lang?: string
  countryId?: number
  cityId?: string
  categoryId?: string
  minRating?: number
  maxPrice?: number
  currency?: string
  sortBy?: string
  sortDirection?: 'Asc' | 'Desc'
  page?: number
  pageSize?: number
}

export interface BackendDestination {
  id: string
  name?: string
  description?: string
  coverImageUrl?: string
  averageRating?: number
  reviewCount?: number
  popularityScore?: number
  cityId?: string
  categoryId?: string
  latitude?: number
  longitude?: number
  [key: string]: unknown
}

export async function getDestinations(filters: DestinationFilters = {}): Promise<PagedResult<BackendDestination>> {
  const { data } = await api.get<BackendPagedResult<BackendDestination>>('/Destinations', { params: filters })
  return normalizePagedResult<BackendDestination>(data, '/Destinations')
}

export async function getDestination(id: string, lang?: string): Promise<BackendDestination> {
  const { data } = await api.get<BackendDestination>(`/Destinations/${encodeURIComponent(id)}`, {
    params: lang ? { lang } : undefined,
  })
  return data
}
