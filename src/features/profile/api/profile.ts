import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { Preferences, Profile, ProfileUpdate, Visit } from '../types'

let sample: Profile = {
  fullName: 'Elena Rostova',
  email: 'elena.rostova@example.com',
  country: 'DE',
  language: 'en',
  avatarUrl: null,
  memberId: '#TB-88421',
  preferences: { interests: ['history', 'museums', 'food', 'architecture', 'culture'], budget: 'moderate' },
}

const sampleVisits: Visit[] = [
  { id: '1', name: 'Egyptian Museum Cairo', location: 'Tahrir Square', visitedAt: '2024-10-12' },
  { id: '2', name: 'Philae Island Temple', location: 'Aswan', visitedAt: '2024-11-03' },
]

interface TouristProfileResponse {
  userId: string
  fullName: string | null
  email: string | null
  nationalityCode: string | null
  preferredLanguage: string | null
  budget: string | null
  photoUrl: string | null
  interests: Array<{ code: string; name?: string | null }> | null
}

let profileLanguage = 'en'
let avatarObjectUrl: string | null = null

/**
 * The API's photoUrl is only a storage key and GET /profile/photo needs the bearer token, so an <img src> cannot
 * load it directly. Download the image with the token and hand the page a local object URL instead.
 */
async function loadAvatar(hasPhoto: boolean): Promise<string | null> {
  const previous = avatarObjectUrl
  let next: string | null = null
  if (hasPhoto) {
    try {
      const { data } = await api.get<Blob>('/profile/photo', { responseType: 'blob' })
      next = URL.createObjectURL(data)
    } catch {
      // A missing or unreadable photo must not break the profile: fall back to the initials avatar
      next = null
    }
  }
  avatarObjectUrl = next
  if (previous) URL.revokeObjectURL(previous)
  return next
}

function mapProfile(dto: TouristProfileResponse): Profile {
  profileLanguage = dto.preferredLanguage || 'en'
  const budget = dto.budget?.toLowerCase()
  return {
    fullName: dto.fullName || '',
    email: dto.email || '',
    country: dto.nationalityCode || '',
    language: profileLanguage,
    avatarUrl: null,
    memberId: dto.userId,
    preferences: {
      interests: (dto.interests ?? []).map((item) => item.code),
      budget: budget === 'economy' ? 'budget' : budget === 'premium' ? 'luxury' : 'moderate',
    },
  }
}

export async function getProfile(): Promise<Profile> {
  if (USE_MOCKS) return mockResponse(sample)
  const { data: dto } = await api.get<TouristProfileResponse>('/profile')
  return { ...mapProfile(dto), avatarUrl: await loadAvatar(Boolean(dto.photoUrl)) }
}

export async function updateProfile(update: ProfileUpdate): Promise<void> {
  if (USE_MOCKS) {
    const { photo, ...fields } = update
    sample = { ...sample, ...fields, avatarUrl: photo ? URL.createObjectURL(photo) : sample.avatarUrl }
    return mockResponse(undefined)
  }
  await api.put('/profile', { fullName: update.fullName, nationalityCode: update.country })
  if (update.photo) {
    const form = new FormData()
    // The part name must match the IFormFile parameter of PUT /api/v1/profile/photo
    form.append('file', update.photo)
    await api.put('/profile/photo', form)
  }
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  if (USE_MOCKS) {
    sample = { ...sample, preferences }
    return mockResponse(undefined)
  }
  const budget = { budget: 'Economy', moderate: 'Standard', luxury: 'Premium' }[preferences.budget]
  await api.put('/profile/preferences', {
    preferredLanguage: profileLanguage,
    budget,
    interestCodes: preferences.interests,
  })
}

export async function getVisits(): Promise<Visit[]> {
  if (USE_MOCKS) return mockResponse(sampleVisits)
  // The API has no visit-history resource. Keep the activity panel usable without issuing a dead request.
  return []
}
