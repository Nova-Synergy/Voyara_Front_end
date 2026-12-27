import { useQuery } from '@tanstack/react-query'
import { useUserLocation } from '@/features/location/context'
import { getNearbyPlaces } from '../api/nearby'
import type { PlaceCategory } from '../categories'

/** Real places around the shared location. Markers, lists and counts all read from this one result. */
export function useNearbyPlaces(radiusKm: number, categories: PlaceCategory[]) {
  const { center } = useUserLocation()

  return useQuery({
    queryKey: ['places', 'nearby', center.latitude, center.longitude, radiusKm, categories.join(',')],
    queryFn: ({ signal }) => getNearbyPlaces(center, radiusKm, categories, signal),
    staleTime: 5 * 60_000,
  })
}
