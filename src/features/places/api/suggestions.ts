import { api } from '@/api/client'
import { type BackendPagedResult, extractCollection, isRecord, mapEnumValue } from '@/api/responses'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { REGIONS, type PlaceSuggestion, type PlaceSuggestionDto, type Region, type SuggestionInput, type SuggestionStatus } from '../suggestionTypes'

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

// Newest first
let sample: PlaceSuggestion[] = [
  { id: '1', name: 'Dendera Temple Complex', region: 'upperEgypt', status: 'pending', submittedAt: daysAgo(2) },
  { id: '2', name: 'Medinet Habu', region: 'upperEgypt', status: 'approved', submittedAt: daysAgo(58) },
  { id: '3', name: 'Tombs of the Nobles', region: 'aswanNubia', status: 'approved', submittedAt: daysAgo(72) },
  { id: '4', name: 'Old Cataract Promenade', region: 'aswanNubia', status: 'revision', submittedAt: daysAgo(118) },
]

const SUGGESTION_STATUSES: readonly SuggestionStatus[] = ['pending', 'approved', 'rejected']

function normalizeStatus(value: unknown): SuggestionStatus {
  const mapped = mapEnumValue(value, SUGGESTION_STATUSES, { revision: 'revision' })
  if (!mapped) {
    throw new Error(`Unsupported place suggestion status: ${String(value)}`)
  }
  return mapped
}

function isRegion(value: unknown): value is Region {
  return typeof value === 'string' && (REGIONS as readonly string[]).includes(value)
}

function mapSuggestion(raw: unknown): PlaceSuggestion {
  if (!isRecord(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') {
    throw new Error('Unexpected place suggestion item structure from /place-suggestions')
  }

  const submittedAt =
    typeof raw.submittedAt === 'string'
      ? raw.submittedAt
      : typeof raw.createdAt === 'string'
        ? raw.createdAt
        : ''

  return {
    id: raw.id,
    name: raw.name,
    status: normalizeStatus(raw.status),
    submittedAt,
    ...(isRegion(raw.region) ? { region: raw.region } : {}),
    ...(typeof raw.description === 'string' ? { description: raw.description } : {}),
    ...(typeof raw.reason === 'string' ? { reason: raw.reason } : {}),
    ...(typeof raw.latitude === 'number' ? { latitude: raw.latitude } : {}),
    ...(typeof raw.longitude === 'number' ? { longitude: raw.longitude } : {}),
    ...(raw.decisionReason === null || typeof raw.decisionReason === 'string'
      ? { decisionReason: raw.decisionReason }
      : {}),
    ...(raw.destinationId === null || typeof raw.destinationId === 'string'
      ? { destinationId: raw.destinationId }
      : {}),
    ...(Array.isArray(raw.photos) ? { photos: raw.photos } : {}),
  }
}

export async function getMySuggestions(): Promise<PlaceSuggestion[]> {
  if (USE_MOCKS) return mockResponse(sample)
  const { data } = await api.get<BackendPagedResult<PlaceSuggestionDto> | PlaceSuggestionDto[]>(
    '/place-suggestions',
    { params: { page: 1, pageSize: 100 } },
  )
  return extractCollection<PlaceSuggestionDto>(data, '/place-suggestions').map(mapSuggestion)
}

export async function submitSuggestion(input: SuggestionInput): Promise<void> {
  if (USE_MOCKS) {
    sample = [{ id: crypto.randomUUID(), name: input.name, region: input.region, status: 'pending', submittedAt: new Date().toISOString() }, ...sample]
    return mockResponse(undefined, 700)
  }
  await api.post('/place-suggestions', {
    name: input.name,
    description: input.description,
    latitude: input.latitude,
    longitude: input.longitude,
    reason: input.reason,
  })
}
