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
  return (await api.get<FavoritePlace[]>('/favorites')).data
}

export async function addFavorite(place: FavoritePlace): Promise<void> {
  if (USE_MOCKS) {
    if (!sample.some((favorite) => favorite.id === place.id)) sample = [...sample, place]
    return mockResponse(undefined, 201)
  }
  await api.post('/favorites', { destinationId: place.id })
}

export async function removeFavorite(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.filter((place) => place.id !== id)
    return mockResponse(undefined, 200)
  }
  await api.delete(`/favorites/${id}`)
}
