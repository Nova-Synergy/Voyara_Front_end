import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { Review, ReviewInput, ReviewTarget } from '../types'

// Mock places have no photo; the page shows no thumbnail when imageUrl is null
const targets: Record<string, ReviewTarget> = {
  karnak: { id: 'karnak', name: 'Karnak Temple Complex', city: 'Luxor', imageUrl: null },
  'valley-of-the-kings': { id: 'valley-of-the-kings', name: 'Valley of the Kings', city: 'Luxor', imageUrl: null },
  citadel: { id: 'citadel', name: 'Citadel of Saladin', city: 'Cairo', imageUrl: null },
}
const fallback = (id: string): ReviewTarget => ({ id, name: id.replaceAll('-', ' '), city: 'Egypt', imageUrl: null })

let sample: Review[] = [
  { id: '1', destinationId: 'karnak', destinationName: 'Karnak Temple Complex', rating: 5, visitDate: '2024-10-18', status: 'approved', text: 'Arrived at 6:30 AM right at gates opening to beat the Nile cruise tour groups. The Great Hypostyle Hall was almost deserted.' },
  { id: '2', destinationId: 'valley-of-the-kings', destinationName: 'Valley of the Kings', rating: 5, visitDate: '2024-11-05', status: 'pending', text: 'Go early and bring water.' },
  { id: '3', destinationId: 'citadel', destinationName: 'Citadel of Saladin', rating: 4, visitDate: '2024-08-21', status: 'rejected', text: 'Great views over Cairo.' },
]

/** Mock photos are temporary blob URLs, so free them when the review changes or is deleted */
const releasePhoto = (url?: string) => {
  if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
}

export async function getReviewTarget(id: string): Promise<ReviewTarget> {
  if (USE_MOCKS) return mockResponse(targets[id] ?? fallback(id))
  return (await api.get<ReviewTarget>(`/destinations/${id}`)).data
}

export async function getMyReviews(): Promise<Review[]> {
  if (USE_MOCKS) return mockResponse(sample)
  // The supplied contract has no endpoint for the signed-in user's review list.
  return []
}

export async function saveReview({ id, photo, ...input }: ReviewInput): Promise<void> {
  if (USE_MOCKS) {
    // A new or edited review goes back to moderation. Like the real API, a new photo replaces the old one.
    const previous = id ? sample.find((item) => item.id === id) : undefined
    let photoUrl = previous?.photoUrl
    if (photo) {
      releasePhoto(photoUrl)
      photoUrl = URL.createObjectURL(photo)
    }
    const review: Review = { ...input, id: id ?? crypto.randomUUID(), status: 'pending', destinationName: (targets[input.destinationId] ?? fallback(input.destinationId)).name, photoUrl }
    sample = id ? sample.map((item) => (item.id === id ? review : item)) : [review, ...sample]
    return mockResponse(undefined)
  }
  // Review DTOs in Swagger are JSON and do not accept an attached photo.
  if (id) await api.put(`/reviews/${id}`, { rating: input.rating, text: input.text, visitDate: input.visitDate })
  else await api.post('/reviews', { destinationId: input.destinationId, rating: input.rating, text: input.text, visitDate: input.visitDate })
}

export async function deleteReview(id: string): Promise<void> {
  if (USE_MOCKS) {
    releasePhoto(sample.find((item) => item.id === id)?.photoUrl)
    sample = sample.filter((item) => item.id !== id)
    return mockResponse(undefined, 200)
  }
  await api.delete(`/reviews/${id}`)
}
