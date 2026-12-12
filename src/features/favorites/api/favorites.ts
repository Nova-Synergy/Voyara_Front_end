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

interface FavoriteDestinationDto {
  id: string
  name?: string | null
  imageUrl?: string | null
  coverImageUrl?: string | null
  price?: number | null
  currency?: string | null
}

interface FavoriteDto {
  id: string
  destinationId: string
  name?: string | null
  imageUrl?: string | null
  coverImageUrl?: string | null
  price?: number | null
  currency?: string | null
  destination?: FavoriteDestinationDto | null
}

export async function getFavorites(): Promise<FavoritePlace[]> {
  if (USE_MOCKS) return mockResponse(sample)
  const { data } = await api.get<{ items: FavoriteDto[] }>('/favorites', { params: { page: 1, pageSize: 100 } })
  return data.items.map((item) => {
    const card = item.destination
    const price = item.price ?? card?.price ?? null
    const imageUrl = [item.imageUrl, item.coverImageUrl, card?.imageUrl, card?.coverImageUrl]
      .find((url): url is string => Boolean(url?.trim()))
    // Rating, city and opening status are not part of the favorites response, so they stay unset
    return {
      id: item.destinationId,
      name: item.name ?? card?.name ?? '',
      location: '',
      imageUrl: imageUrl?.trim() ?? null,
      priceFrom: price ?? undefined,
      currency: item.currency ?? card?.currency ?? undefined,
    }
  })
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
