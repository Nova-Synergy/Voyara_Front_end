import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { Journey } from '../types'

let sample: Journey | null = {
  id: 'luxor-nile-odyssey',
  title: 'Luxor & Aswan Journey',
  travelers: 2,
  days: [
    {
      id: 'day-1', label: 'East Bank', icon: 'wb_sunny', distanceKm: 6.4, transitMinutes: 18, startTime: '08:00', budget: 850, date: '2026-04-12', title: 'East Bank',
      stops: [
        { id: 'karnak', name: 'Karnak Temple Complex', location: 'Luxor · Ancient Temple', imageUrl: null, time: '08:30', note: 'Morning light', guide: { id: 'tarek-mansour', name: 'Tarek Mansour' } },
        { id: 'luxor-museum', name: 'Luxor Museum', location: 'Luxor · Curated Antiquities', imageUrl: null, time: '13:00', note: 'Indoor respite', guide: null },
        { id: 'luxor-night', name: 'Luxor Temple by Night', location: 'Luxor · Illuminated Monument', imageUrl: null, time: '18:00', note: 'Sunset illumination', guide: null },
      ],
    },
    {
      id: 'day-2', label: 'West Bank', icon: 'landscape', distanceKm: 22.5, transitMinutes: 55, startTime: '07:00', budget: 1400, date: '2026-04-13', title: 'West Bank',
      stops: [
        { id: 'valley-kings', name: 'Valley of the Kings', location: 'Luxor · Royal Tombs', imageUrl: null, time: '07:30', note: 'Early entry', guide: null },
        { id: 'hatshepsut', name: 'Temple of Hatshepsut', location: 'Luxor · Mortuary Temple', imageUrl: null, time: '11:00', note: 'Before the midday heat', guide: null },
        { id: 'medinet-habu', name: 'Medinet Habu', location: 'Luxor · Mortuary Temple', imageUrl: null, time: '15:00', note: 'Quiet afternoon', guide: null },
      ],
    },
    {
      id: 'day-3', label: 'Nile & Philae', icon: 'sailing', distanceKm: 14.2, transitMinutes: 40, startTime: '08:30', budget: 1100, date: '2026-04-14', title: 'Nile & Philae',
      stops: [
        { id: 'felucca', name: 'Felucca Ride on the Nile', location: 'Aswan · Nile Cruise', imageUrl: null, time: '09:00', note: 'Calm water', guide: null },
        { id: 'philae', name: 'Philae Island Temple', location: 'Aswan · Island Sanctuary', imageUrl: null, time: '13:00', note: 'Golden afternoon', guide: null },
      ],
    },
  ],
}

/** The user's active itinerary, or null when none is planned yet */
export async function getJourney(_id?: string): Promise<Journey | null> {
  if (USE_MOCKS) return mockResponse(sample)
  // The backend answers 204 or an empty body when there is no journey
  return (await api.get<Journey | ''>('/journey')).data || null
}

export async function addStop(_journeyId: string, dayId: string, input: { name: string; startTime: string; endTime: string }): Promise<Journey | null> {
  if (USE_MOCKS) {
    if (sample) {
      sample = {
        ...sample,
        days: sample.days.map((day) => day.id === dayId
          ? { ...day, stops: [...day.stops, { id: `stop-${Date.now()}`, name: input.name, location: '', imageUrl: null, time: input.startTime, startTime: input.startTime, endTime: input.endTime, note: '', guide: null, kind: 'temple' as const }] }
          : day),
      }
    }
    return mockResponse(sample)
  }
  return (await api.post<Journey>(`/journey/${_journeyId}/days/${dayId}/stops`, input)).data
}

export async function addDay(_journeyId: string): Promise<Journey | null> {
  if (USE_MOCKS) {
    if (sample) {
      const index = sample.days.length + 1
      sample = { ...sample, days: [...sample.days, { id: `day-${index}`, label: `Day ${index}`, icon: 'map', distanceKm: 0, transitMinutes: 0, startTime: '09:00', budget: 0, date: '', title: `Day ${index}`, stops: [] }] }
    }
    return mockResponse(sample)
  }
  return (await api.post<Journey>(`/journey/${_journeyId}/days`)).data
}

export async function removeStop(stopId: string): Promise<void> {
  if (USE_MOCKS) {
    if (sample) sample = { ...sample, days: sample.days.map((day) => ({ ...day, stops: day.stops.filter((stop) => stop.id !== stopId) })) }
    return mockResponse(undefined, 250)
  }
  await api.delete(`/journey/stops/${stopId}`)
}

/** Asks the AI to adjust the itinerary, e.g. "start one hour later". Returns the updated journey. */
export async function regenerateJourney(prompt: string): Promise<Journey | null> {
  // Sample mode has no AI, so the itinerary comes back unchanged
  if (USE_MOCKS) return mockResponse(sample, 1000)
  return (await api.post<Journey>('/journey/regenerate', { prompt })).data
}
