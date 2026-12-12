import { api } from '@/api/client'
import { cityNameOf, citySlugOf, loadCities, type AdminCity } from '@/features/admin/api/geo'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore } from '../data/sample'
import type { AdminGuide, AdminGuideFilters, AdminGuideListResult, GuideStatus, LanguageLevel, UpdateGuideStatus } from '../types'
import { GUIDES_PAGE_SIZE } from './params'

/** GuideApplicationListItemDto from GET /admin/guides. `status` is the GuideStatus enum (number unless the server sends names). */
interface GuideApplicationItem {
  id: string
  userId: string
  fullName: string
  cityId: string
  status: number | string
  submittedAt: string | null
}

/** GuideProfileDetailsDto from GET /admin/guides/{id}. */
interface GuideProfileDetails {
  id: string
  fullName: string
  photoUrl: string | null
  bio: string
  yearsOfExperience: number
  averageRating: number
  reviewCount: number
  cityId: string
  status: number | string
  languages: Array<{ languageCode: string; proficiency: string }>
  pricing: Array<{ unit: number | string; amount: number; currency: string }>
  management?: { rejectionReason: string | null } | null
}

interface BackendPage<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

const GUIDE_STATUS_NAMES: GuideStatus[] = ['pending', 'approved', 'rejected', 'suspended']
const STATUS_QUERY: Record<GuideStatus, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', suspended: 'Suspended' }

const toGuideStatus = (value: number | string): GuideStatus => {
  const name = typeof value === 'number' ? GUIDE_STATUS_NAMES[value] : String(value).toLowerCase()
  return GUIDE_STATUS_NAMES.includes(name as GuideStatus) ? (name as GuideStatus) : 'pending'
}

const toLevel = (proficiency: string): LanguageLevel => {
  const level = proficiency.toLowerCase()
  return level === 'native' || level === 'fluent' ? level : 'conversational'
}

/** The API identifies a guide's city by id; known cities are recognised by their coordinates. */
function guideCity(cityId: string, cities: AdminCity[]): string {
  const city = cities.find((item) => item.id === cityId)
  const slug = city ? citySlugOf(city) : null
  return slug ? cityNameOf(slug) : '—'
}

function toAdminGuide(item: GuideApplicationItem, cities: AdminCity[], details?: GuideProfileDetails): AdminGuide {
  const price = details?.pricing[0]
  return {
    id: item.id,
    name: item.fullName,
    title: '',
    category: 'guide',
    licenseNo: item.id.slice(0, 8).toUpperCase(),
    city: guideCity(item.cityId, cities),
    area: '',
    bio: details?.bio ?? '',
    specialties: [],
    languages: (details?.languages ?? []).map((language) => ({ code: language.languageCode.toLowerCase(), level: toLevel(language.proficiency) })),
    rating: details?.averageRating ?? 0,
    reviewCount: details?.reviewCount ?? 0,
    yearsExperience: details?.yearsOfExperience ?? 0,
    toursCount: 0,
    responseRate: 0,
    rate: price?.amount ?? 0,
    rateHours: 0,
    availableToday: false,
    avatarUrl: details?.photoUrl ?? null,
    status: toGuideStatus(item.status),
    documents: [],
    incidentNote: null,
    statusReason: details?.management?.rejectionReason ?? null,
  }
}

async function fetchGuidePage(params: Record<string, string | number | undefined>) {
  const { data } = await api.get<BackendPage<GuideApplicationItem>>('/admin/guides', { params })
  return data
}

export async function getAdminGuides(filters: AdminGuideFilters): Promise<AdminGuideListResult> {
  if (USE_MOCKS) {
    const query = filters.q.trim().toLowerCase()
    const matches = guideStore
      .filter((guide) => filters.status === 'all' || guide.status === filters.status)
      .filter((guide) => filters.city === 'all' || guide.city === filters.city)
      .filter((guide) => filters.language === 'all' || guide.languages.some((language) => language.code === filters.language))
      .filter((guide) => !query || [guide.name, guide.licenseNo, guide.area].some((value) => value.toLowerCase().includes(query)))
    const start = (filters.page - 1) * GUIDES_PAGE_SIZE
    const count = (status: AdminGuide['status']) => guideStore.filter((guide) => guide.status === status).length
    return mockResponse({
      items: matches.slice(start, start + GUIDES_PAGE_SIZE),
      pageNumber: filters.page,
      pageSize: GUIDES_PAGE_SIZE,
      totalCount: matches.length,
      stats: { total: guideStore.length, approved: count('approved'), pending: count('pending'), suspended: count('suspended') },
    })
  }
  // AdminGuidesController filters by status and name only; the city and language filters are not available on the server
  const page = await fetchGuidePage({
    status: filters.status === 'all' ? undefined : STATUS_QUERY[filters.status],
    search: filters.q.trim() || undefined,
    page: filters.page,
    pageSize: GUIDES_PAGE_SIZE,
  })
  const countOf = async (status?: GuideStatus) => (await fetchGuidePage({ status: status && STATUS_QUERY[status], page: 1, pageSize: 1 })).totalCount
  const [cities, details, total, approved, pending, suspended] = await Promise.all([
    // Only used for the city column, so a failure must not take the whole list down
    loadCities().catch((): AdminCity[] => []),
    // The list rows are thin, so load each profile for its bio, languages, price and rejection reason
    Promise.allSettled(page.items.map((item) => api.get<GuideProfileDetails>(`/admin/guides/${item.id}`).then((r) => r.data))),
    countOf(),
    countOf('approved'),
    countOf('pending'),
    countOf('suspended'),
  ])
  return {
    items: page.items.map((item, index) => {
      const result = details[index]
      return toAdminGuide(item, cities, result.status === 'fulfilled' ? result.value : undefined)
    }),
    pageNumber: page.page,
    pageSize: page.pageSize,
    totalCount: page.totalCount,
    stats: { total, approved, pending, suspended },
  }
}

/** Approve, reject, suspend or reinstate a guide */
export async function updateGuideStatus({ id, status, reason }: UpdateGuideStatus): Promise<void> {
  if (USE_MOCKS) {
    const guide = guideStore.find((item) => item.id === id)
    if (guide) {
      guide.status = status
      guide.statusReason = status === 'approved' ? null : (reason ?? null)
    }
    return mockResponse(undefined, 500)
  }
  // AdminGuidesController has one endpoint per transition instead of a status patch
  if (status === 'approved') await api.post(`/admin/guides/${id}/approve`)
  else if (status === 'rejected') await api.post(`/admin/guides/${id}/reject`, { reason: reason?.trim() || 'Rejected by an administrator' })
  else await api.post(`/admin/guides/${id}/suspend`)
}
