import { api } from '@/api/client'
import { type BackendPagedResult, extractCollection, isRecord, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore, requestStore, sampleAvailability, sampleReviews } from '../data/sample'
import { guideCityId, guideCitySlug } from '../options'
import type { AvailabilityDay, CreateGuideRequest, Guide, GuideDetails, GuideFilters, GuideLanguage, GuideListResult, GuideRequest, GuideReview, LanguageLevel, TimeSlot } from '../types'
import { GUIDES_PAGE_SIZE, toParams } from './params'

const priceMatches = (rate: number, price: GuideFilters['price']) =>
  price === 'all' || (price === 'budget' && rate < 800) || (price === 'standard' && rate >= 800 && rate <= 1500) || (price === 'premium' && rate > 1500)

const ratingMatches = (guide: Guide, rating: GuideFilters['rating']) =>
  rating === 'all' || (rating === 'top' ? guide.reviewCount >= 50 : guide.rating >= Number(rating))

const toPublicGuide = (guide: (typeof guideStore)[number]): Guide => guide as Guide

function filterSample(filters: GuideFilters): GuideListResult {
  const approved = guideStore.filter((guide) => guide.status === 'approved' && guide.category === 'guide')
  const matches = approved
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

interface BackendGuidePricingDto {
  unit: number | string
  amount: number
  currency: string
}

interface BackendGuideListItemDto {
  id: string
  fullName?: string
  name?: string
  photoUrl?: string | null
  avatarUrl?: string | null
  yearsOfExperience?: number
  yearsExperience?: number
  averageRating?: number
  rating?: number
  reviewCount?: number
  cityId?: string
  city?: string
  languages?: Array<string | { languageCode?: string; proficiency?: string; code?: string; level?: LanguageLevel }>
  pricing?: BackendGuidePricingDto[]
  rate?: number
  rateHours?: number
  bio?: string
  title?: string
  licenseNo?: string
  area?: string
  specialties?: string[]
  status?: number | string
}

interface BackendGuideDetailsDto extends BackendGuideListItemDto {
  reviews?: GuideReview[]
  availability?: unknown[]
}

const GUIDE_STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const
const LANGUAGE_LEVELS: readonly LanguageLevel[] = ['native', 'fluent', 'conversational']

function normalizeLanguageLevel(value: unknown): LanguageLevel {
  return mapEnumValue(value, LANGUAGE_LEVELS) ?? 'fluent'
}

function normalizeGuideLanguages(languages: BackendGuideListItemDto['languages']): GuideLanguage[] {
  if (!Array.isArray(languages)) return []
  return languages
    .map((entry): GuideLanguage | null => {
      if (typeof entry === 'string') return { code: entry, level: 'fluent' }
      if (isRecord(entry)) {
        const code = typeof entry.code === 'string'
          ? entry.code
          : typeof entry.languageCode === 'string'
            ? entry.languageCode
            : ''
        if (!code) return null
        return { code, level: normalizeLanguageLevel(entry.level ?? entry.proficiency) }
      }
      return null
    })
    .filter((entry): entry is GuideLanguage => entry !== null)
}

function pricingUnitHours(unit: unknown): number {
  const mapped = mapEnumValue(unit, ['perhour', 'halfday', 'fullday'] as const)
  if (mapped === 'halfday') return 4
  if (mapped === 'fullday') return 8
  return 1
}

/** The price a card shows. Same choice as the server's price filter: EGP, half day, then per hour, then full day. */
function sessionPricing(pricing: BackendGuidePricingDto[] | undefined) {
  if (!Array.isArray(pricing)) return undefined
  const inEgp = pricing.filter((price) => price.currency === 'EGP')
  const ofHours = (hours: number) => inEgp.find((price) => pricingUnitHours(price.unit) === hours)
  return ofHours(4) ?? ofHours(1) ?? ofHours(8) ?? pricing[0]
}

function toGuide(dto: BackendGuideListItemDto): Guide {
  const primaryPricing = sessionPricing(dto.pricing)
  return {
    id: dto.id,
    name: dto.name ?? dto.fullName ?? '',
    title: dto.title ?? '',
    category: 'guide',
    licenseNo: dto.licenseNo ?? '',
    city: dto.city ?? guideCitySlug(dto.cityId) ?? '',
    area: dto.area ?? '',
    bio: dto.bio ?? '',
    specialties: Array.isArray(dto.specialties) ? dto.specialties : [],
    languages: normalizeGuideLanguages(dto.languages),
    rating: typeof dto.rating === 'number' ? dto.rating : (dto.averageRating ?? 0),
    reviewCount: dto.reviewCount ?? 0,
    yearsExperience: dto.yearsExperience ?? dto.yearsOfExperience ?? 0,
    toursCount: 0,
    responseRate: 100,
    rate: typeof dto.rate === 'number' ? dto.rate : (primaryPricing?.amount ?? 0),
    rateHours: typeof dto.rateHours === 'number' ? dto.rateHours : pricingUnitHours(primaryPricing?.unit),
    availableToday: false,
    avatarUrl: dto.avatarUrl !== undefined ? dto.avatarUrl : (dto.photoUrl ?? null),
    status: mapEnumValue(dto.status, GUIDE_STATUSES) ?? 'approved',
  }
}

function isFrontendAvailabilityDay(value: unknown): value is AvailabilityDay {
  return isRecord(value)
    && typeof value.date === 'string'
    && (value.state === 'available' || value.state === 'partial' || value.state === 'booked')
}

function toGuideDetails(dto: BackendGuideDetailsDto): GuideDetails {
  const base = toGuide(dto)
  return {
    ...base,
    reviews: Array.isArray(dto.reviews) ? dto.reviews : [],
    availability: Array.isArray(dto.availability) ? dto.availability.filter(isFrontendAvailabilityDay) : [],
  }
}

// How each filter choice is asked of GET /guides
const PRICE_PARAMS: Record<GuideFilters['price'], { minPrice?: number; maxPrice?: number }> = {
  all: {}, budget: { maxPrice: 799.99 }, standard: { minPrice: 800, maxPrice: 1500 }, premium: { minPrice: 1500.01 },
}
const RATING_PARAMS: Record<GuideFilters['rating'], { minRating?: number; minReviewCount?: number }> = {
  all: {}, '4.5': { minRating: 4.5 }, '4.8': { minRating: 4.8 }, top: { minReviewCount: 50 },
}
const SORT_PARAMS: Record<GuideFilters['sort'], string> = {
  recommended: 'Recommended', rating: 'Rating', priceLow: 'PriceLow', priceHigh: 'PriceHigh',
}

export async function getGuides(filters: GuideFilters): Promise<GuideListResult> {
  if (USE_MOCKS) return mockResponse(filterSample(filters))
  const { data } = await api.get<BackendPagedResult<BackendGuideListItemDto> & { availableCount?: number }>('/guides', {
    params: {
      ...toParams({ cityId: guideCityId(filters.city), language: filters.language, page: filters.page }),
      ...PRICE_PARAMS[filters.price],
      ...RATING_PARAMS[filters.rating],
      sortBy: SORT_PARAMS[filters.sort],
      currency: 'EGP',
      pageSize: GUIDES_PAGE_SIZE,
    },
  })
  const page = normalizePagedResult<BackendGuideListItemDto, Guide>(data, '/guides', toGuide)
  return {
    ...page,
    availableCount: typeof data?.availableCount === 'number' ? data.availableCount : page.totalCount,
  }
}

export async function getGuide(id: string): Promise<GuideDetails> {
  if (USE_MOCKS) {
    const guide = guideStore.find((item) => item.id === id && item.status === 'approved')
    if (!guide) throw new Error('Guide not found')
    return mockResponse({ ...toPublicGuide(guide), reviews: sampleReviews(id), availability: sampleAvailability(id) })
  }
  const { data } = await api.get<BackendGuideDetailsDto>(`/guides/${id}`)
  if (!isRecord(data) || typeof data.id !== 'string') {
    throw new Error(`Unexpected response structure from /guides/${id}`)
  }
  return toGuideDetails(data)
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
  durationHours: number; partySize: number; preferredLanguage: string; status: number | string; createdAt: string | null
}
interface GuideRequestDetailsDto extends GuideRequestSummaryDto {
  specialRequirements: string | null; chatThreadId: string | null
  session: { meetingLocation: string } | null
}

const REQUEST_STATUSES = ['pending', 'accepted', 'declined', 'cancelled', 'expired', 'completed'] as const
const REQUEST_STATUS_ALIASES: Record<string, GuideRequest['status']> = {
  pending: 'pending',
  accepted: 'accepted',
  rejected: 'declined',
  declined: 'declined',
  cancelled: 'cancelled',
}

const requestStatus = (status: number | string): GuideRequest['status'] => {
  const mapped = mapEnumValue(status, REQUEST_STATUSES, REQUEST_STATUS_ALIASES)
  if (mapped === 'accepted' || mapped === 'declined' || mapped === 'cancelled' || mapped === 'pending') {
    return mapped
  }
  return 'pending'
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
  const { data } = await api.get<BackendPagedResult<GuideRequestSummaryDto> | GuideRequestSummaryDto[]>(
    '/guide-requests',
    { params: { page: 1, pageSize: 100 } },
  )
  return extractCollection<GuideRequestSummaryDto>(data, '/guide-requests')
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
