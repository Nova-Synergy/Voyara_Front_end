import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore, requestStore, sampleAvailability, sampleReviews } from '../data/sample'
import type { CreateGuideRequest, Guide, GuideDetails, GuideFilters, GuideListResult, GuideRequest, TimeSlot } from '../types'
import { GUIDES_PAGE_SIZE, toParams } from './params'

const priceMatches = (rate: number, price: GuideFilters['price']) =>
  price === 'all' || (price === 'budget' && rate < 800) || (price === 'standard' && rate >= 800 && rate <= 1500) || (price === 'premium' && rate > 1500)

const ratingMatches = (guide: Guide, rating: GuideFilters['rating']) =>
  rating === 'all' || (rating === 'top' ? guide.reviewCount >= 50 : guide.rating >= Number(rating))

const toPublicGuide = (guide: (typeof guideStore)[number]): Guide => guide as Guide

function filterSample(filters: GuideFilters): GuideListResult {
  const approved = guideStore.filter((guide) => guide.status === 'approved')
  const matches = approved
    .filter((guide) => filters.category === 'all' || guide.category === filters.category)
    .filter((guide) => filters.city === 'all' || guide.city === filters.city)
    .filter((guide) => filters.language === 'any' || (guide.languages ?? []).some((language) => language.code === filters.language))
    .filter((guide) => guide.rate !== undefined && guide.rating !== undefined && guide.reviewCount !== undefined && priceMatches(guide.rate, filters.price) && ratingMatches(toPublicGuide(guide), filters.rating))
  const sorters: Record<GuideFilters['sort'], (a: Guide, b: Guide) => number> = {
    recommended: (a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating,
    rating: (a, b) => b.rating - a.rating,
    priceLow: (a, b) => a.rate - b.rate,
    priceHigh: (a, b) => b.rate - a.rate,
  }
  const sorted = matches.map(toPublicGuide).sort(sorters[filters.sort])
  const start = (filters.page - 1) * GUIDES_PAGE_SIZE
  return {
    items: sorted.slice(start, start + GUIDES_PAGE_SIZE),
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

interface GuideRequestSummaryDto {
  id: string; guideProfileId: string; guideName: string; date: string; startTime: string
  durationHours: number; partySize: number; preferredLanguage: string; status: string; createdAt: string | null
}
interface GuideRequestDetailsDto extends GuideRequestSummaryDto {
  specialRequirements: string | null; chatThreadId: string | null
  session: { meetingLocation: string } | null
}
interface Paged<T> { items: T[] }

const requestStatus = (status: string): GuideRequest['status'] => {
  switch (status.toLowerCase()) {
    case 'accepted': return 'accepted'
    case 'rejected': return 'declined'
    case 'cancelled': return 'cancelled'
    default: return 'pending'
  }
}

function toGuideRequest(dto: GuideRequestSummaryDto, details?: GuideRequestDetailsDto): GuideRequest {
  return {
    id: dto.id, guideId: dto.guideProfileId, guideName: dto.guideName, guideTitle: '', guideLicenseNo: '', guideAvatarUrl: null,
    tripId: null, tourTitle: details?.specialRequirements ?? '',
    startsAt: `${dto.date}T${dto.startTime}`, meetingPoint: details?.session?.meetingLocation ?? null,
    groupSize: dto.partySize, note: details?.specialRequirements ?? '', status: requestStatus(dto.status),
    createdAt: dto.createdAt ?? new Date(0).toISOString(), chatThreadId: details?.chatThreadId ?? null,
  }
}

async function getRequestSummaries(): Promise<GuideRequestSummaryDto[]> {
  const { data } = await api.get<Paged<GuideRequestSummaryDto>>('/guide-requests', { params: { page: 1, pageSize: 100 } })
  return data.items
}

/** The latest request the signed-in user made to this guide, or null. */
export async function getRequestForGuide(guideId: string): Promise<GuideRequest | null> {
  if (USE_MOCKS) {
    const latest = requestStore.filter((request) => request.guideId === guideId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
    return mockResponse(latest ? settleSample(latest) : null)
  }
  const requests = await getRequestSummaries()
  const latest = requests.filter((request) => request.guideProfileId === guideId).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))[0]
  if (!latest) return null
  const detail = (await api.get<GuideRequestDetailsDto>(`/guide-requests/${latest.id}`)).data
  return toGuideRequest(latest, detail)
}

export async function getMyRequests(): Promise<GuideRequest[]> {
  if (USE_MOCKS) return mockResponse([...requestStore].map(settleSample).sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  return (await getRequestSummaries()).map((request) => toGuideRequest(request))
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
      guideTitle: guide.title ?? '',
      guideLicenseNo: guide.licenseNo ?? '',
      guideAvatarUrl: guide.avatarUrl ?? null,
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
  const { data } = await api.post<GuideRequestDetailsDto>('/guide-requests', {
    guideProfileId: payload.guideId,
    date: payload.date,
    startTime: `${String(startHour).padStart(2, '0')}:00:00`,
    durationHours: 2,
    partySize: payload.groupSize,
    preferredLanguage: null,
    specialRequirements: [payload.tourTitle, payload.note].filter(Boolean).join('\n'),
  })
  return toGuideRequest(data, data)
}

export async function cancelRequest(id: string): Promise<void> {
  if (USE_MOCKS) {
    const request = requestStore.find((item) => item.id === id)
    if (request) request.status = 'cancelled'
    return mockResponse(undefined, 300)
  }
  await api.put(`/guide-requests/${id}/cancel`)
}
