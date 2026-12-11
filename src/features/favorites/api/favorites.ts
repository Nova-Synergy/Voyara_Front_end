import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import philae from '../assets/philae.jpg'
import type { FavoritePlace } from '../types'

// Only Philae has a bundled sample photo. Add photos to ../assets and import them here, or let the API supply imageUrl.
let sample: FavoritePlace[] = [
  { id: 'karnak', name: 'Karnak Temple Complex', location: 'Luxor · Ancient Temple', rating: 4.9, priceFrom: 450, isOpen: true, imageUrl: null },
  { id: 'valley-of-the-kings', name: 'Valley of the Kings', location: 'Luxor · Royal Tombs', rating: 4.8, priceFrom: 600, isOpen: true, imageUrl: null },
  { id: 'philae', name: 'Philae Island Temple', location: 'Aswan · Island Sanctuary', rating: 4.9, priceFrom: 450, isOpen: true, imageUrl: philae },
  { id: 'egyptian-museum', name: 'Egyptian Museum Cairo', location: 'Cairo · Museum', rating: 4.7, priceFrom: 350, isOpen: true, imageUrl: null },
]

export async function getFavorites(): Promise<FavoritePlace[]> {
  if (USE_MOCKS) return mockResponse(sample)
  const { data } = await api.get<{ items: Array<{ destinationId: string }> }>('/favorites', { params: { page: 1, pageSize: 100 } })
  return Promise.all(data.items.map(async ({ destinationId }) => {
    const { data: destination } = await api.get<{ id: string; name: string | null; description: string | null; latitude: number; longitude: number }>(`/Destinations/${destinationId}`)
    return {
      id: destinationId,
      name: destination.name || '',
      location: `${destination.latitude.toFixed(3)}, ${destination.longitude.toFixed(3)}`,
      imageUrl: null,
      rating: 0,
      priceFrom: 0,
      isOpen: false,
    }
  }))
}

export async function addFavorite(place: FavoritePlace): Promise<void> {
  if (USE_MOCKS) {
    if (!sample.some((favorite) => favorite.id === place.id)) sample = [...sample, place]
    return mockResponse(undefined, 201)
  }
  await api.post(`/favorites/${place.id}`)
}

export async function removeFavorite(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.filter((place) => place.id !== id)
    return mockResponse(undefined, 200)
  }
  await api.delete(`/favorites/${id}`)
}
