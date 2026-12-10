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

export async function getProfile(): Promise<Profile> {
  if (USE_MOCKS) return mockResponse(sample)
  return (await api.get<Profile>('/profile')).data
}

export async function updateProfile(update: ProfileUpdate): Promise<void> {
  if (USE_MOCKS) {
    const { photo, ...fields } = update
    sample = { ...sample, ...fields, avatarUrl: photo ? URL.createObjectURL(photo) : sample.avatarUrl }
    return mockResponse(undefined)
  }
  const form = new FormData()
  Object.entries(update).forEach(([key, value]) => value && form.append(key, value))
  await api.put('/profile', form)
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  if (USE_MOCKS) {
    sample = { ...sample, preferences }
    return mockResponse(undefined)
  }
  await api.put('/profile/preferences', preferences)
}

export async function getVisits(): Promise<Visit[]> {
  if (USE_MOCKS) return mockResponse(sampleVisits)
  return (await api.get<Visit[]>('/profile/visits')).data
}
