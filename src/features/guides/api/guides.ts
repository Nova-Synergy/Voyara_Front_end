import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore, requestStore, sampleAvailability, sampleReviews } from '../data/sample'
import type { CreateGuideRequest, Guide, GuideDetails, GuideFilters, GuideListResult, GuideRequest, TimeSlot } from '../types'
import { GUIDES_PAGE_SIZE, toParams } from './params'

const priceMatches = (rate: number, price: GuideFilters['price']) =>
  price === 'all' || (price === 'budget' && rate < 800) || (price === 'standard' && rate >= 800 && rate <= 1500) || (price === 'premium' && rate > 1500)

const ratingMatches = (guide: Guide, rating: GuideFilters['rating']) =>
  rating === 'all' || (rating === 'top' ? guide.reviewCount >= 50 : guide.rating >= Number(rating))

const toPublicGuide = ({ documents: _documents, incidentNote: _incidentNote, statusReason: _statusReason, ...guide }: (typeof guideStore)[number]): Guide => guide

function filterSample(filters: GuideFilters): GuideListResult {
  const approved = guideStore.filter((guide) => guide.status === 'approved')
  const matches = approved
    .filter((guide) => filters.category === 'all' || guide.category === filters.category)
    .filter((guide) => filters.city === 'all' || guide.city === filters.city)
    .filter((guide) => filters.language === 'any' || guide.languages.some((language) => language.code === filters.language))
    .filter((guide) => priceMatches(guide.rate, filters.price) && ratingMatches(guide, filters.rating))
  const sorters: Record<GuideFilters['sort'], (a: Guide, b: Guide) => number> = {
    recommended: (a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating,
    rating: (a, b) => b.rating - a.rating,
    priceLow: (a, b) => a.rate - b.rate,
    priceHigh: (a, b) => b.rate - a.rate,
  }
  const sorted = [...matches].sort(sorters[filters.sort])
  const start = (filters.page - 1) * GUIDES_PAGE_SIZE
  return {
    items: sorted.slice(start, start + GUIDES_PAGE_SIZE).map(toPublicGuide),
    pageNumber: filters.page,
    pageSize: GUIDES_PAGE_SIZE,
    totalCount: sorted.length,
    availableCount: approved.filter((guide) => guide.availableToday).length,
  }
}

export async function getGuides(filters: GuideFilters): Promise<GuideListResult> {
  if (USE_MOCKS) return mockResponse(filterSample(filters))
  return (await api.get<GuideListResult>('/guides', { params: { ...toParams(filters), pageSize: GUIDES_PAGE_SIZE } })).data
}

export async function getGuide(id: string): Promise<GuideDetails> {
  if (USE_MOCKS) {
    const guide = guideStore.find((item) => item.id === id && item.status === 'approved')
    if (!guide) throw new Error('Guide not found')
    return mockResponse({ ...toPublicGuide(guide), reviews: sampleReviews(id), availability: sampleAvailability(id) })
  }
  return (await api.get<GuideDetails>(`/guides/${id}`)).data
}

// ---- Requests -------------------------------------------------------------------------------

/** In sample mode a pending request is accepted by the "guide" after a few seconds, so the whole flow can be tried. */
function settleSample(request: GuideRequest) {
  if (request.status === 'pending' && Date.now() - Date.parse(request.createdAt) > 6000) {
    request.status = 'accepted'
    request.meetingPoint = 'Main entrance of the site'
  }
  return request
}

const slotHour: Record<TimeSlot, number> = { morning: 9, afternoon: 14, evening: 18 }

/** The latest request the signed-in user made to this guide, or null. */
export async function getRequestForGuide(guideId: string): Promise<GuideRequest | null> {
  if (USE_MOCKS) {
    const latest = requestStore.filter((request) => request.guideId === guideId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
    return mockResponse(latest ? settleSample(latest) : null)
  }
  // The backend answers 204 or an empty body when there is no request
  const { data } = await api.get<GuideRequest[] | { items: GuideRequest[] }>('/guide-requests', { params: { page: 1, pageSize: 100 } })
  const requests = Array.isArray(data) ? data : data.items
  return requests.filter((request) => request.guideId === guideId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
}

export async function getMyRequests(): Promise<GuideRequest[]> {
  if (USE_MOCKS) return mockResponse([...requestStore].map(settleSample).sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  const { data } = await api.get<GuideRequest[] | { items: GuideRequest[] }>('/guide-requests', { params: { page: 1, pageSize: 100 } })
  return Array.isArray(data) ? data : data.items
}

export async function createRequest(payload: CreateGuideRequest): Promise<GuideRequest> {
  if (USE_MOCKS) {
    const guide = guideStore.find((item) => item.id === payload.guideId)
    if (!guide) throw new Error('Guide not found')
    const startsAt = new Date(`${payload.date}T00:00:00`)
    startsAt.setHours(slotHour[payload.timeSlot])
    const request: GuideRequest = {
      id: `request-${Date.now()}`,
      guideId: guide.id,
      guideName: guide.name,
      guideTitle: guide.title,
      guideLicenseNo: guide.licenseNo,
      guideAvatarUrl: guide.avatarUrl,
      tripId: null,
      tourTitle: payload.tourTitle,
      startsAt: startsAt.toISOString(),
      meetingPoint: null,
      groupSize: payload.groupSize,
      note: payload.note,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    requestStore.push(request)
    return mockResponse(request)
  }
  const startHour = slotHour[payload.timeSlot]
  return (await api.post<GuideRequest>('/guide-requests', {
    guideProfileId: payload.guideId,
    date: payload.date,
    startTime: `${String(startHour).padStart(2, '0')}:00:00`,
    durationHours: 2,
    partySize: payload.groupSize,
    preferredLanguage: null,
    specialRequirements: [payload.tourTitle, payload.note].filter(Boolean).join('\n'),
  })).data
}

export async function cancelRequest(id: string): Promise<void> {
  if (USE_MOCKS) {
    const request = requestStore.find((item) => item.id === id)
    if (request) request.status = 'cancelled'
    return mockResponse(undefined, 300)
  }
  await api.put(`/guide-requests/${id}/cancel`)
}
