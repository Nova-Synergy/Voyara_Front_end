import { api } from '@/api/client'
import type { Coords } from '@/features/location/geo'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { PlaceCategory } from '../categories'

export interface NearbyPlace {
  id: string
  category: PlaceCategory
  name: string | null
  nameEn: string | null
  nameAr: string | null
  latitude: number
  longitude: number
  distanceKm: number
  address: string | null
  phone: string | null
  openingHours: string | null
  /** Set when the place is a published Voyara destination. */
  destinationId: string | null
}

export interface NearbyPlacesResponse {
  /** Nearest first. */
  items: NearbyPlace[]
  /** Categories that had more results than the server returns. */
  truncatedCategories: PlaceCategory[]
  /** False when OpenStreetMap could not be reached; `items` may then be incomplete. */
  liveDataAvailable: boolean
}

export async function getNearbyPlaces(center: Coords, radiusKm: number, categories: PlaceCategory[], signal?: AbortSignal): Promise<NearbyPlacesResponse> {
  if (USE_MOCKS) return mockResponse<NearbyPlacesResponse>({ items: [], truncatedCategories: [], liveDataAvailable: false })

  const { data } = await api.get<NearbyPlacesResponse>('/places/nearby', {
    params: { lat: center.latitude, lng: center.longitude, radius: radiusKm, category: categories.join(',') },
    signal,
  })
  if (!Array.isArray(data?.items)) throw new Error('Unexpected response from /places/nearby')
  return data
}

export function placeName(place: NearbyPlace, language: string, fallback: string) {
  return (language.startsWith('ar') ? place.nameAr : place.nameEn) || place.name || fallback
}
