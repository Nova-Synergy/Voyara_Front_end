import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { PlaceSuggestion, SuggestionInput } from '../suggestionTypes'

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

// Newest first
let sample: PlaceSuggestion[] = [
  { id: '1', name: 'Dendera Temple Complex', region: 'upperEgypt', status: 'pending', submittedAt: daysAgo(2) },
  { id: '2', name: 'Medinet Habu', region: 'upperEgypt', status: 'approved', submittedAt: daysAgo(58) },
  { id: '3', name: 'Tombs of the Nobles', region: 'aswanNubia', status: 'approved', submittedAt: daysAgo(72) },
  { id: '4', name: 'Old Cataract Promenade', region: 'aswanNubia', status: 'revision', submittedAt: daysAgo(118) },
]

export async function getMySuggestions(): Promise<PlaceSuggestion[]> {
  if (USE_MOCKS) return mockResponse(sample)
  return (await api.get<PlaceSuggestion[]>('/places/suggestions/mine')).data
}

export async function submitSuggestion({ photo, ...input }: SuggestionInput): Promise<void> {
  if (USE_MOCKS) {
    sample = [{ id: crypto.randomUUID(), name: input.name, region: input.region, status: 'pending', submittedAt: new Date().toISOString() }, ...sample]
    return mockResponse(undefined, 700)
  }
  const form = new FormData()
  Object.entries(input).forEach(([key, value]) => form.append(key, value))
  form.append('photo', photo)
  await api.post('/places/suggestions', form)
}
