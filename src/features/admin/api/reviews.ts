import { api } from '@/api/client'
import { type BackendPagedResult, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'reported' | 'hidden'
export type ReviewAction = 'approve' | 'reject' | 'hide' | 'restore'

export interface AdminReview {
  id: string
  rating: number
  snippet: string
  body: string
  authorName: string
  authorHandle?: string
  authorId: string
  destination: string
  region: string
  createdAt: string | null
  status: ReviewStatus
  flags?: string
}

export interface ReviewFilters {
  status: ReviewStatus
  search: string
  rating: string
  page: number
  pageSize: number
}

export type ReviewCounts = Record<ReviewStatus, number>

interface ReviewResponse {
  id: string
  rating: number
  snippet: string
  body: string
  authorName: string
  authorId: string
  destination: string
  region: string
  createdAt: string | null
  status: number | string
}

interface ReviewCountsResponse {
  pending: number
  approved: number
  rejected: number
  reported: number
  hidden: number
}

const REVIEW_STATUSES: readonly ReviewStatus[] = ['pending', 'approved', 'rejected', 'reported', 'hidden']

const fromResponse = (review: ReviewResponse): AdminReview => {
  const status = mapEnumValue(review.status, REVIEW_STATUSES)
  if (!status) throw new Error(`Unsupported review status: ${String(review.status)}`)
  return {
    ...review,
    authorHandle: review.authorName,
    createdAt: review.createdAt ?? '',
    status,
  }
}

/** Matches AdminReviewsController and its DTOs in the .NET API. */
const real = {
  list: async (f: ReviewFilters): Promise<PagedResult<AdminReview>> => {
    const { data } = await api.get<BackendPagedResult<ReviewResponse>>('/admin/reviews', {
      params: { ...f, search: f.search.trim() || undefined, rating: f.rating || undefined },
    })
    return normalizePagedResult<ReviewResponse, AdminReview>(data, '/admin/reviews', fromResponse)
  },
  counts: async () => {
    const { data } = await api.get<ReviewCountsResponse>('/admin/reviews/counts')
    return data
  },
  decide: (id: string, action: ReviewAction, note: string) => {
    if (action === 'approve') return api.post(`/admin/reviews/${id}/approve`).then(() => undefined)
    if (action === 'reject') return api.post(`/admin/reviews/${id}/reject`, { reason: note.trim() }).then(() => undefined)
    return Promise.reject(new Error(`The review API does not support the "${action}" action.`))
  },
  approveMany: async (ids: string[]) => {
    await Promise.all(ids.map((id) => api.post(`/admin/reviews/${id}/approve`)))
  },
  remove: (_id: string) => Promise.reject(new Error('Deleting reviews is not supported by the review API.')),
  autoClassify: (): Promise<{ processed: number }> => Promise.reject(new Error('Automatic review classification is not supported by the review API.')),
}

const seed: AdminReview[] = [
  ['Unauthorized vendor pushed overpriced camel rides outside the perimeter gate and refused to leave us alone for almost an hour.', 1, 'Karim Hassan', 'karim_hassan', 'Giza Necropolis', 'Giza Plateau', '2026-10-24', 'reported'],
  ['Early morning entry to Karnak Temple gave us magical golden hour photos with zero crowds. Worth every minute of the early start.', 5, 'Sarah Jenkins', 'sarah_j_nomad', 'Karnak Temple Complex', 'Luxor East Bank', '2026-10-24', 'pending'],
  ['The solar barque museum relocation is complete. Grand Egyptian Museum staff were helpful and the signage is excellent.', 4.8, 'Mahmoud Fouad', 'm_fouad', 'Grand Egyptian Museum', 'Giza', '2026-10-24', 'approved'],
  ['Philae Island motorboat captains still ask for baksheesh above ticket counter price, be ready to negotiate.', 3, 'Lucas Vidal', 'lucas_v', 'Philae Temple Island', 'Aswan', '2026-10-23', 'pending'],
  ['Contact my telegram channel @tour_cheapest_deals for 50% discount on Nile cruises, limited offer only this week!!!', 1, 'Spam Bot Account', 'promo_bot_9', 'Valley of the Kings', 'Luxor West Bank', '2026-10-23', 'rejected'],
  ['Construction works ongoing near the northern gate of White Desert reserve, the camp access road is partly closed.', 4, 'Nour Al-Din', 'nour_al_din', 'White Desert Reserve', 'New Valley', '2026-10-22', 'hidden'],
  ['Sunset felucca ride around Elephantine Island was the highlight of our trip. Our captain Ahmed was kind and honest about prices.', 5, 'Elena Petrova', 'elena_p', 'Elephantine Island', 'Aswan', '2026-10-22', 'pending'],
  ['The ticket queue at Abu Simbel took over two hours and no one explained the process. Needs better organisation.', 2, 'David Cohen', 'dcohen', 'Abu Simbel Temples', 'Aswan', '2026-10-21', 'pending'],
  ['Khan el-Khalili is overwhelming but wonderful. Bargain politely and the shopkeepers become friends.', 4.5, 'Aya Mostafa', 'aya_m', 'Khan el-Khalili', 'Cairo', '2026-10-21', 'approved'],
  ['Siwa salt lake floating experience was unreal, very clean and well managed by local guides.', 5, 'Tom Becker', 'tom_b', 'Siwa Oasis', 'Matrouh', '2026-10-20', 'approved'],
  ['Taxi driver from the airport charged triple the metered fare and refused to use the meter.', 1.5, 'Ines Garcia', 'ines_g', 'Cairo Airport Transfers', 'Cairo', '2026-10-20', 'reported'],
  ['Hatshepsut temple is stunning, go before 8am to avoid the heat and the coaches.', 5, 'Omar Khaled', 'omar_k', 'Hatshepsut Temple', 'Luxor West Bank', '2026-10-19', 'approved'],
].map(([body, rating, authorName, authorHandle, destination, region, createdAt, status], i) => ({
  id: `REV-${88000 + i}`,
  rating: rating as number,
  snippet: (body as string).length > 90 ? `${(body as string).slice(0, 87)}...` : (body as string),
  body: body as string,
  authorName: authorName as string,
  authorHandle: authorHandle as string,
  authorId: `USR-${String(1200 + i * 37).padStart(5, '0')}`,
  destination: destination as string,
  region: region as string,
  createdAt: `${createdAt as string}T10:${String(10 + i)}:00Z`,
  status: status as ReviewStatus,
  flags: status === 'reported' ? 'Reported by 2 travelers' : status === 'rejected' ? 'Auto-classifier: promotional content' : undefined,
}))

let mockReviews = seed

const mock = {
  list: (f: ReviewFilters) => {
    const q = f.search.trim().toLowerCase()
    const min = Number(f.rating) || 0
    const rows = mockReviews.filter(
      (r) => r.status === f.status && r.rating >= min && (!q || [r.body, r.authorName, r.authorHandle ?? '', r.authorId, r.destination].some((v) => v.toLowerCase().includes(q))),
    )
    return delay(paginate(rows, f.page, f.pageSize))
  },
  counts: () => {
    const counts: ReviewCounts = { pending: 0, approved: 0, rejected: 0, reported: 0, hidden: 0 }
    mockReviews.forEach((r) => counts[r.status]++)
    return delay(counts)
  },
  decide: (id: string, action: ReviewAction) => {
    const next: Record<ReviewAction, ReviewStatus> = { approve: 'approved', reject: 'rejected', hide: 'hidden', restore: 'pending' }
    mockReviews = mockReviews.map((r) => (r.id === id ? { ...r, status: action === 'restore' && r.status === 'hidden' ? 'approved' : next[action] } : r))
    return delay(undefined)
  },
  approveMany: (ids: string[]) => {
    mockReviews = mockReviews.map((r) => (ids.includes(r.id) ? { ...r, status: 'approved' } : r))
    return delay(undefined)
  },
  remove: (id: string) => {
    mockReviews = mockReviews.filter((r) => r.id !== id)
    return delay(undefined)
  },
  autoClassify: () => delay({ processed: mockReviews.filter((r) => r.status === 'pending').length }, 600),
}

export const reviewsApi = USE_MOCKS ? mock : real
