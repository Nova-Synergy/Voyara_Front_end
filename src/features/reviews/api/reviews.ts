import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { Review, ReviewInput, ReviewTarget } from '../types'

const targets: Record<string, ReviewTarget> = {
  karnak: { id: 'karnak', name: 'Karnak Temple Complex', city: 'Luxor', imageUrl: 'https://lh3.googleusercontent.com/aida/ALJJyrBvWrKYs3o0dGg3tcgx52bYSZkMUL60mwrTLzyUirraqA7ChCzkO1IAQrOVOT-jtFlcc87TVHnEt-MnQhNv6m4AAnjBKHW2EhOQ5eQuEdymnAK7GYCuOzF943OGgLtFqIvjbX9-Mc1MH13D_iSnWlCDrKqJLfGoI95MMHABqH1AeL6xj7E4Slr_boDIj2VsinBYaLD_eiolef7_sevuwtzTjTAm-ZHPTC-bxMfVXGrqnY4sN7A' },
  'valley-of-the-kings': { id: 'valley-of-the-kings', name: 'Valley of the Kings', city: 'Luxor', imageUrl: null },
  citadel: { id: 'citadel', name: 'Citadel of Saladin', city: 'Cairo', imageUrl: null },
}
const fallback = (id: string): ReviewTarget => ({ id, name: id.replaceAll('-', ' '), city: 'Egypt', imageUrl: null })

let sample: Review[] = [
  { id: '1', destinationId: 'karnak', destinationName: 'Karnak Temple Complex', rating: 5, visitDate: '2024-10-18', status: 'approved', text: 'Arrived at 6:30 AM right at gates opening to beat the Nile cruise tour groups. The Great Hypostyle Hall was almost deserted.' },
  { id: '2', destinationId: 'valley-of-the-kings', destinationName: 'Valley of the Kings', rating: 5, visitDate: '2024-11-05', status: 'pending', text: 'Go early and bring water.' },
  { id: '3', destinationId: 'citadel', destinationName: 'Citadel of Saladin', rating: 4, visitDate: '2024-08-21', status: 'rejected', text: 'Great views over Cairo.' },
]

export async function getReviewTarget(id: string): Promise<ReviewTarget> {
  if (USE_MOCKS) return mockResponse(targets[id] ?? fallback(id))
  return (await api.get<ReviewTarget>(`/destinations/${id}`)).data
}

export async function getMyReviews(): Promise<Review[]> {
  if (USE_MOCKS) return mockResponse(sample)
  return (await api.get<Review[]>('/reviews/mine')).data
}

export async function saveReview({ id, photo, ...input }: ReviewInput): Promise<void> {
  if (USE_MOCKS) {
    // A new or edited review goes back to moderation
    const review: Review = { ...input, id: id ?? crypto.randomUUID(), status: 'pending', destinationName: (targets[input.destinationId] ?? fallback(input.destinationId)).name }
    sample = id ? sample.map((item) => (item.id === id ? review : item)) : [review, ...sample]
    return mockResponse(undefined)
  }
  const form = new FormData()
  Object.entries(input).forEach(([key, value]) => form.append(key, String(value)))
  if (photo) form.append('photo', photo)
  if (id) await api.put(`/reviews/${id}`, form)
  else await api.post('/reviews', form)
}

export async function deleteReview(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.filter((item) => item.id !== id)
    return mockResponse(undefined, 200)
  }
  await api.delete(`/reviews/${id}`)
}
