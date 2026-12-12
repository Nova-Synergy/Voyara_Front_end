import { api } from '@/api/client'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type PlaceRequestStatus = 'pending' | 'needsRevision' | 'approved' | 'rejected'
export type PlaceDecision = 'approve' | 'reject' | 'revision'
export type DecisionReason = 'duplicate' | 'inaccurate' | 'lowQuality' | 'outOfScope' | 'missingInfo'

export interface PlaceRequest {
  id: string
  name: string
  category: string
  governorate: string
  latitude?: number
  longitude?: number
  summary: string
  practicalNotes: string
  photos: string[]
  photoCount: number
  contributorName: string
  contributorId: string
  contributorTier: string
  submittedAt: string
  status: PlaceRequestStatus
  priority: 'high' | 'normal'
  warning?: 'missingGeo'
}

export interface PlaceRequestFilters {
  status: PlaceRequestStatus | 'all'
  search: string
  page: number
  pageSize: number
}

export type PlaceRequestCounts = Record<PlaceRequestStatus | 'all', number>

export interface PlaceDecisionInput {
  id: string
  decision: PlaceDecision
  reason?: DecisionReason
  message?: string
}

/** PlaceSuggestionResponse from AdminPlaceSuggestionsController (GET /admin/place-suggestions). */
interface PlaceSuggestionResponse {
  id: string
  userId: string
  name: string
  description: string
  latitude: number
  longitude: number
  reason: string
  /** SuggestionStatus: 0 Pending, 1 Approved, 2 Rejected (number unless the server registers a string converter). */
  status: number | string
  decisionReason: string | null
  destinationId: string | null
  createdAt: string | null
  photos: Array<{ id: string; url: string }>
}

interface BackendPage<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

const SUGGESTION_STATUSES = ['pending', 'approved', 'rejected'] as const

const toStatus = (value: number | string): PlaceRequestStatus => {
  const name = typeof value === 'number' ? SUGGESTION_STATUSES[value] : String(value).toLowerCase()
  return name === 'approved' || name === 'rejected' ? name : 'pending'
}

const fromSuggestion = (s: PlaceSuggestionResponse): PlaceRequest => ({
  id: s.id,
  name: s.name,
  category: 'Community suggestion',
  governorate: '—',
  latitude: s.latitude,
  longitude: s.longitude,
  summary: s.description,
  practicalNotes: s.reason,
  photos: s.photos.map((photo) => photo.url),
  photoCount: s.photos.length,
  contributorName: `User ${s.userId.slice(0, 8)}`,
  contributorId: s.userId,
  contributorTier: '',
  submittedAt: s.createdAt ?? '',
  status: toStatus(s.status),
  priority: 'normal',
})

const STATUS_QUERY: Record<PlaceRequestStatus, string | undefined> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', needsRevision: undefined }

/** Matches AdminPlaceSuggestionsController. The API has no "needs revision" state and no counts endpoint. */
const real = {
  list: async (f: PlaceRequestFilters): Promise<PagedResult<PlaceRequest>> => {
    const { data } = await api.get<BackendPage<PlaceSuggestionResponse>>('/admin/place-suggestions', {
      params: { status: f.status === 'all' ? undefined : STATUS_QUERY[f.status], search: f.search.trim() || undefined, page: f.page, pageSize: f.pageSize },
    })
    return { items: data.items.map(fromSuggestion), pageNumber: data.page, pageSize: data.pageSize, totalCount: data.totalCount }
  },
  counts: async (): Promise<PlaceRequestCounts> => {
    const total = async (status?: string) => {
      const { data } = await api.get<BackendPage<PlaceSuggestionResponse>>('/admin/place-suggestions', { params: { status, page: 1, pageSize: 1 } })
      return data.totalCount
    }
    const [all, pending, approved, rejected] = await Promise.all([total(), total('Pending'), total('Approved'), total('Rejected')])
    return { all, pending, needsRevision: 0, approved, rejected }
  },
  decide: async ({ id, decision, reason, message }: PlaceDecisionInput) => {
    if (decision === 'approve') await api.post(`/admin/place-suggestions/${id}/approve`)
    else if (decision === 'reject') await api.post(`/admin/place-suggestions/${id}/reject`, { reason: [reason, message].filter(Boolean).join(': ') })
    else throw new Error('The place suggestions API has no "request revision" action. Reject the suggestion with a reason instead.')
  },
}

const seed: PlaceRequest[] = [
  { name: 'Dendera Temple Complex', category: 'Archaeological Site', governorate: 'Qena (Upper Egypt)', latitude: 26.142, longitude: 32.6702, contributorName: 'Tarek Mansour', contributorId: 'GUIDE-770', photoCount: 6, status: 'pending', priority: 'high',
    summary: 'The Dendera Temple complex sits 2.5km southeast of Dendera town. It is one of the best-preserved temple complexes in all of Egypt, dedicated primarily to the goddess Hathor. The hypostyle hall features 24 composite columns capped with the bovine visage of Hathor.',
    practicalNotes: 'Ticketing office now operates solely on contactless credit/debit cards (Visa/Mastercard). No cash accepted on site. Police checkpoint clearance on Luxor-Qena agricultural road requires licensed transit permits.' },
  { name: 'Wadi El Rayan Waterfalls', category: 'Nature Reserve', governorate: 'Faiyum', latitude: 29.2, longitude: 30.4, contributorName: 'Laila Soliman', contributorId: 'OPS-411', photoCount: 4, status: 'approved', priority: 'normal',
    summary: 'Egypt\'s only natural waterfalls, set in a protected desert reserve with two lakes and sand dunes ideal for sunset photography.', practicalNotes: 'Entry fee collected at the reserve gate. Best visited October to April.' },
  { name: 'Tuna el-Gebel Necropolis', category: 'Archaeological Site', governorate: 'Minya', latitude: 27.7706, longitude: 30.7339, contributorName: 'Hassan Badawy', contributorId: 'USER-8819', photoCount: 5, status: 'needsRevision', priority: 'normal',
    summary: 'Greco-Roman necropolis with the tomb of Petosiris and animal catacombs of ibis and baboons.', practicalNotes: 'Opening hours need verification with the local antiquities office.' },
  { name: 'Sultan Hassan Mosque Madrasa', category: 'Historical Mosque', governorate: 'Cairo (Historic)', contributorName: 'Mariam Nabil', contributorId: 'TOUR-302', photoCount: 9, status: 'pending', priority: 'normal', warning: 'missingGeo',
    summary: 'Monumental 14th century Mamluk mosque-madrasa facing the Citadel, famed for its soaring portal and four-iwan plan.', practicalNotes: 'Modest dress required, shoes removed at the entrance.' },
  { name: 'Temple of Hibis', category: 'Archaeological Site', governorate: 'New Valley (Kharga)', latitude: 25.4627, longitude: 30.5527, contributorName: 'Karim Fahmy', contributorId: 'GUIDE-512', photoCount: 5, status: 'pending', priority: 'normal',
    summary: 'The best-preserved Saite-Persian era temple in Egypt, dedicated to Voyara, located in the Kharga Oasis.', practicalNotes: 'Ask the site guardian for access; a small tip is customary.' },
  { name: 'Qasr Qarun', category: 'Archaeological Site', governorate: 'Faiyum', latitude: 29.4, longitude: 30.6, contributorName: 'Salma Adel', contributorId: 'USER-9032', photoCount: 3, status: 'pending', priority: 'normal',
    summary: 'A Ptolemaic temple on the edge of Lake Qarun, rarely visited and peaceful.', practicalNotes: 'No signage; ask locals in Qasr Qarun village for the dirt road.' },
  { name: 'Al-Muizz Street Night Walk', category: 'Cultural Route', governorate: 'Cairo (Historic)', latitude: 30.0516, longitude: 31.2625, contributorName: 'Yousef Ramadan', contributorId: 'GUIDE-208', photoCount: 7, status: 'approved', priority: 'normal',
    summary: 'A pedestrian route through the largest collection of medieval Islamic architecture in the world, atmospheric after sunset.', practicalNotes: 'Closed to vehicles after 6pm.' },
].map((p, i) => ({
  ...p,
  id: `EG-${9024 - i}`,
  photos: [],
  contributorTier: i % 2 === 0 ? 'Tier 1 Contributor' : 'Tier 2 Contributor',
  submittedAt: `2026-10-${String(24 - i).padStart(2, '0')}T1${i}:10:00Z`,
})) as PlaceRequest[]

let mockRequests = seed

const mock = {
  list: (f: PlaceRequestFilters) => {
    const q = f.search.trim().toLowerCase()
    const rows = mockRequests.filter((r) => (f.status === 'all' || r.status === f.status) && (!q || [r.name, r.governorate, r.contributorName, r.id].some((v) => v.toLowerCase().includes(q))))
    return delay(paginate(rows, f.page, f.pageSize))
  },
  counts: () => {
    const counts: PlaceRequestCounts = { all: mockRequests.length, pending: 0, needsRevision: 0, approved: 0, rejected: 0 }
    mockRequests.forEach((r) => counts[r.status]++)
    return delay(counts)
  },
  decide: ({ id, decision }: PlaceDecisionInput) => {
    const next = { approve: 'approved', reject: 'rejected', revision: 'needsRevision' } as const
    mockRequests = mockRequests.map((r) => (r.id === id ? { ...r, status: next[decision] } : r))
    return delay(undefined)
  },
}

export const placeRequestsApi = USE_MOCKS ? mock : real
