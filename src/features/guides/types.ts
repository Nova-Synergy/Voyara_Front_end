// TODO: match these types and the endpoints in api/ with the backend (Swagger)
import type { PagedResult } from '@/types/common'

export type GuideCategory = 'guide' | 'translator' | 'driver' | 'photographer' | 'assistant'
/** Accreditation state. Only "approved" guides are listed publicly. */
export type GuideStatus = 'approved' | 'pending' | 'suspended' | 'rejected'
export type LanguageLevel = 'native' | 'fluent' | 'conversational'

export interface GuideLanguage {
  /** ISO code: en, ar, fr, de, es, it */
  code: string
  level: LanguageLevel
}

export interface Guide {
  id: string
  name: string
  /** Free text written by the guide, e.g. "Senior Egyptologist & Historian" */
  title: string
  category: GuideCategory
  /** Syndicate license number without the # sign, e.g. "LX-4482" */
  licenseNo: string
  /** Destination slug: luxor, cairo, aswan, alexandria, red-sea */
  city: string
  /** Free text, e.g. "East & West Bank, Karnak" */
  area: string
  bio: string
  specialties: string[]
  languages: GuideLanguage[]
  rating: number
  reviewCount: number
  yearsExperience: number
  toursCount: number
  /** 0-100 */
  responseRate: number
  /** EGP per session */
  rate: number
  /** Length of one session in hours */
  rateHours: number
  availableToday: boolean
  /** Null when the guide has no photo, the UI then shows initials */
  avatarUrl: string | null
  status: GuideStatus
}

export interface GuideReview {
  id: string
  author: string
  /** ISO date of the trip */
  tripDate: string
  rating: number
  text: string
}

export type AvailabilityState = 'available' | 'partial' | 'booked'

export interface AvailabilityDay {
  /** yyyy-mm-dd */
  date: string
  state: AvailabilityState
}

export interface GuideDetails extends Guide {
  reviews: GuideReview[]
  /** Next days with their state, used by the availability widget */
  availability: AvailabilityDay[]
}

export type PriceRange = 'all' | 'budget' | 'standard' | 'premium'
export type RatingFilter = 'all' | '4.5' | '4.8' | 'top'
export type GuideSort = 'recommended' | 'rating' | 'priceLow' | 'priceHigh'

export interface GuideFilters {
  category: GuideCategory | 'all'
  /** Destination slug or "all" */
  city: string
  /** Language code or "any" */
  language: string
  price: PriceRange
  rating: RatingFilter
  sort: GuideSort
  page: number
}

export interface GuideListResult extends PagedResult<Guide> {
  /** Guides that can take a booking right now (for the "available in real-time" counter) */
  availableCount: number
}

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled'
export type TimeSlot = 'morning' | 'afternoon' | 'evening'

export interface GuideRequest {
  id: string
  guideId: string
  guideName: string
  guideTitle: string
  guideLicenseNo: string
  guideAvatarUrl: string | null
  /** Set when the request was made for a planned trip */
  tripId: string | null
  tourTitle: string
  /** ISO date and time of the tour */
  startsAt: string
  /** Filled in by the guide when the request is accepted */
  meetingPoint: string | null
  groupSize: number
  note: string
  status: RequestStatus
  createdAt: string
  /** Available only from the authorized request detail response after acceptance. */
  chatThreadId?: string | null
}

export interface CreateGuideRequest {
  guideId: string
  tourTitle: string
  /** yyyy-mm-dd */
  date: string
  timeSlot: TimeSlot
  groupSize: number
  note: string
}

export type ChatSender = 'me' | 'guide'

export interface ChatMessage {
  id: string
  sender: ChatSender
  text: string
  /** ISO date and time */
  createdAt: string
}

/** Admin registry */
export interface GuideDocument {
  id: string
  name: string
  verified: boolean
  /** Link to the uploaded file, when there is one */
  url: string | null
}

export type AdminGuide = Pick<Guide, 'id' | 'name' | 'status'> & Partial<Omit<Guide, 'id' | 'name' | 'status'>> & {
  userId?: string
  cityId?: string
  submittedAt?: string | null
  documents?: GuideDocument[]
  /** Short text from the moderation and incident log. Null when the guide has none. */
  incidentNote?: string | null
  /** Why the guide was suspended or rejected */
  statusReason?: string | null
}

export interface AdminGuideFilters {
  q: string
  status: GuideStatus | 'all'
  city: string
  language: string
  page: number
}

export interface AdminGuideStats {
  total: number
  approved: number
  pending: number
  suspended: number
}

export interface AdminGuideListResult extends PagedResult<AdminGuide> {
  stats?: AdminGuideStats
}

export interface UpdateGuideStatus {
  id: string
  status: Exclude<GuideStatus, 'pending'>
  reason?: string
}
