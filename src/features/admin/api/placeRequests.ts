import { api } from '@/api/client'
import { type BackendPagedResult, isRecord, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type PlaceRequestStatus = 'pending' | 'needsRevision' | 'approved' | 'rejected'
export type PlaceDecision = 'approve' | 'reject' | 'revision'
export type DecisionReason = 'duplicate' | 'inaccurate' | 'lowQuality' | 'outOfScope' | 'missingInfo'

export interface PlaceRequest {
  id: string
  name: string
  category?: string
  governorate?: string
  latitude?: number
  longitude?: number
  summary: string
  practicalNotes: string
  photos: string[]
  photoCount: number
  contributorName?: string
  contributorId: string
  submittedAt: string | null
  status: PlaceRequestStatus
  priority?: 'high' | 'normal'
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

interface SuggestionDto {
  id: string
  userId: string
  name: string
  description: string
  latitude: number
  longitude: number
  reason: string
  status: number | string
  createdAt: string | null
  photos: Array<{ id: string; url: string }> | null
}

const REQUEST_STATUSES: readonly PlaceRequestStatus[] = ['pending', 'approved', 'rejected']
const STATUS_QUERY: Record<PlaceRequestStatus, string | undefined> = {
  pending: 'Pending',
  needsRevision: undefined,
  approved: 'Approved',
  rejected: 'Rejected',
}

const mapSuggestion = (row: SuggestionDto): PlaceRequest => {
  const status = mapEnumValue(row.status, REQUEST_STATUSES)
  if (!status) throw new Error(`Unsupported suggestion status: ${String(row.status)}`)
  const photos = Array.isArray(row.photos) ? row.photos.map((photo) => photo.url) : []
  return {
    id: row.id,
    name: row.name,
    category: 'Community suggestion',
    governorate: '—',
    summary: row.description,
    practicalNotes: row.reason,
    latitude: row.latitude,
    longitude: row.longitude,
    photos,
    photoCount: photos.length,
    contributorName: `User ${row.userId.slice(0, 8)}`,
    contributorId: row.userId,
    submittedAt: row.createdAt,
    status,
    priority: 'normal',
  }
}

const real = {
  list: async (f: PlaceRequestFilters): Promise<PagedResult<PlaceRequest>> => {
    const status = f.status === 'all' ? undefined : STATUS_QUERY[f.status]
    const { data } = await api.get<BackendPagedResult<SuggestionDto>>('/admin/place-suggestions', {
      params: { status, search: f.search.trim() || undefined, page: f.page, pageSize: f.pageSize },
    })
    return normalizePagedResult<SuggestionDto, PlaceRequest>(data, '/admin/place-suggestions', mapSuggestion)
  },
  counts: async () => {
    const statuses: Array<PlaceRequestStatus | 'all'> = ['pending', 'approved', 'rejected', 'all']
    const entries = await Promise.all(statuses.map(async (status) => {
      const queryStatus = status === 'all' ? undefined : STATUS_QUERY[status]
      const { data } = await api.get<BackendPagedResult<SuggestionDto>>('/admin/place-suggestions', {
        params: { status: queryStatus, page: 1, pageSize: 1 },
      })
      if (!isRecord(data) || typeof data.totalCount !== 'number') {
        throw new Error('Unexpected response structure from /admin/place-suggestions')
      }
      return [status, data.totalCount] as const
    }))
    const counts = Object.fromEntries(entries) as Partial<PlaceRequestCounts>
    return { all: counts.all ?? 0, pending: counts.pending ?? 0, needsRevision: 0, approved: counts.approved ?? 0, rejected: counts.rejected ?? 0 }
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
  { name: 'Tuna el-Gebel Necropolis', category: 'Archaeological Site', governorate: 'Minya', latitude: 27.7706, longitude: 30.7339, contributorName: 'Hassan Badawy', contributorId: 'USER-8819', photoCount: 5, status: 'pending', priority: 'normal',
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
  submittedAt: `2026-10-${String(24 - i).padStart(2, '0')}T1${i}:10:00Z`,
})) as PlaceRequest[]

let mockRequests = seed

const mock = {
  list: (f: PlaceRequestFilters) => {
    const q = f.search.trim().toLowerCase()
    const rows = mockRequests.filter((r) => (f.status === 'all' || r.status === f.status) && (!q || [r.name, r.governorate, r.contributorName, r.id].some((v) => v?.toLowerCase().includes(q))))
    return delay(paginate(rows, f.page, f.pageSize))
  },
  counts: () => {
    const counts: PlaceRequestCounts = { all: mockRequests.length, pending: 0, needsRevision: 0, approved: 0, rejected: 0 }
    mockRequests.forEach((r) => counts[r.status]++)
    return delay(counts)
  },
  decide: ({ id, decision }: PlaceDecisionInput) => {
    const next: Record<PlaceDecision, PlaceRequestStatus> = { approve: 'approved', reject: 'rejected', revision: 'needsRevision' }
    mockRequests = mockRequests.map((r) => (r.id === id ? { ...r, status: next[decision] } : r))
    return delay(undefined)
  },
}

export const placeRequestsApi = USE_MOCKS ? mock : real
