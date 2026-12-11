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

function mapProfile(dto: TouristProfileResponse): Profile {
  profileLanguage = dto.preferredLanguage || 'en'
  const budget = dto.budget?.toLowerCase()
  return {
    fullName: dto.fullName || '',
    email: dto.email || '',
    country: dto.nationalityCode || '',
    language: profileLanguage,
    avatarUrl: dto.photoUrl,
    memberId: dto.userId,
    preferences: {
      interests: (dto.interests ?? []).map((item) => item.code),
      budget: budget === 'economy' ? 'budget' : budget === 'premium' ? 'luxury' : 'moderate',
    },
  }
}

export async function getProfile(): Promise<Profile> {
  if (USE_MOCKS) return mockResponse(sample)
  return mapProfile((await api.get<TouristProfileResponse>('/profile')).data)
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
    form.append('photo', update.photo)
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
