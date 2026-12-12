import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { Journey } from '../types'

interface JourneyDto {
  id: string; title: string; totalDays: number
  days: Array<{ id: string; dayNumber: number; date: string | null; items: Array<{
    id: string; destinationId: string; startTime: string | null; endTime: string | null
    destinationName: string | null; imageUrl: string | null
  }> }>
}

const clock = (value: string | null) => value?.slice(0, 5) ?? '09:00'
function toJourney(dto: JourneyDto): Journey {
  return {
    id: dto.id, title: dto.title, travelers: 1,
    days: dto.days.map((day) => ({
      id: day.id, label: `Day ${day.dayNumber}`, title: `Day ${day.dayNumber}`, icon: 'map',
      distanceKm: 0, transitMinutes: 0, budget: 0, date: day.date ?? '', startTime: clock(day.items[0]?.startTime ?? null),
      stops: day.items.map((item) => ({
        id: item.id, name: item.destinationName ?? 'Destination', location: '', imageUrl: item.imageUrl,
        time: clock(item.startTime), startTime: clock(item.startTime), endTime: clock(item.endTime), note: '', guide: null,
      })),
    })),
  }
}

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
export async function getJourney(id?: string): Promise<Journey | null> {
  if (USE_MOCKS) return mockResponse(sample)
  const { data } = await api.get<JourneyDto | null>(id ? `/journeys/${id}` : '/journeys/mine')
  return data ? toJourney(data) : null
}

export async function addStop(journeyId: string, dayId: string, dayNumber: number, input: { destinationId: string; name: string; startTime: string; endTime: string }): Promise<Journey | null> {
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
  await api.post(`/journeys/${journeyId}/items`, { dayNumber, destinationId: input.destinationId, startTime: input.startTime, endTime: input.endTime, transport: 'Walking' })
  return getJourney(journeyId)
}

export async function addDay(_journeyId: string): Promise<Journey | null> {
  if (USE_MOCKS) {
    if (sample) {
      const index = sample.days.length + 1
      sample = { ...sample, days: [...sample.days, { id: `day-${index}`, label: `Day ${index}`, icon: 'map', distanceKm: 0, transitMinutes: 0, startTime: '09:00', budget: 0, date: '', title: `Day ${index}`, stops: [] }] }
    }
    return mockResponse(sample)
  }
  await api.post(`/journeys/${_journeyId}/days`)
  return getJourney(_journeyId)
}

export async function removeStop(journeyId: string, stopId: string): Promise<void> {
  if (USE_MOCKS) {
    if (sample) sample = { ...sample, days: sample.days.map((day) => ({ ...day, stops: day.stops.filter((stop) => stop.id !== stopId) })) }
    return mockResponse(undefined, 250)
  }
  await api.delete(`/journeys/${journeyId}/items/${stopId}`)
}

/** Asks the AI to adjust the itinerary, e.g. "start one hour later". Returns the updated journey. */
export async function regenerateJourney(journeyId: string, prompt: string): Promise<Journey | null> {
  // Sample mode has no AI, so the itinerary comes back unchanged
  if (USE_MOCKS) return mockResponse(sample, 1000)
  await api.post(`/journeys/${journeyId}/customize`, { instruction: prompt })
  return getJourney(journeyId)
}
