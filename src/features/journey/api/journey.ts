import axios from 'axios'
import { api } from '@/api/client'
import { toIsoDate } from '@/lib/date'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { paths } from '@/routes/paths'
import type { Journey, JourneyDay, NewStop, Stop, StopTimes } from '../types'
import { addDays } from '../utils'

const start = addDays(toIsoDate(), 14)
const date = (offset: number) => addDays(start, offset)

const stop = (id: string, name: string, kind: Stop['kind'], startTime: string, endTime: string, rest: Partial<Stop> = {}): Stop => ({
  id, name, kind, startTime, endTime, location: '', description: '', imageUrl: null, chips: [], ...rest,
})

// One active trip, shared by the My Journey and Trip Hub pages. Photos come from the API (imageUrl); the samples have none.
let sample: Journey[] = [
  {
    id: 'luxor-nile-odyssey',
    title: 'Luxor & Nile Valley Cultural Odyssey',
    travelers: 2,
    days: [
      {
        id: 'd1', title: 'East Bank', icon: 'wb_sunny', date: date(0), weather: '31°C Sunny', budgetEgp: 850,
        stops: [
          stop('s1', 'Karnak Temple Complex', 'monument', '09:00', '11:30', {
            location: 'Luxor · Ancient Temple',
            description: 'Explore the magnificent Hypostyle Hall and sacred scarab obelisks before tour bus surges arrive. Includes e-tickets and local fast-track entry.',
            chips: [{ icon: 'wb_twilight', label: 'Morning Peak Avoidance' }],
            info: { icon: 'navigation', text: '15 min drive from hotel', extra: 'Self-guided audio available' },
            transfer: { mode: 'car', minutes: 12, distanceKm: 5.4, note: 'along Corniche El Nile' },
          }),
          stop('s2', 'The Terraces at Elephantine View', 'dining', '12:30', '14:00', {
            location: 'Luxor · Nile-view dining',
            description: 'Shaded Nile-view dining featuring authentic Upper Egyptian mezze, grilled sea bass, fresh mint limonana, and quiet felucca vistas.',
            chips: [{ icon: 'restaurant', label: 'Lunch & Refresh' }, { icon: 'check_circle', label: 'Table Confirmed', tone: 'success' }],
            info: { icon: 'stars', text: 'Table 14 (Riverfront Frontage)', extra: 'Dietary: Halal & Vegetarian options saved' },
            action: { icon: 'menu_book', label: 'View Menu', to: paths.diningStays },
            transfer: { mode: 'walk', minutes: 8, distanceKm: 0.8, note: 'along the pedestrian embankment' },
          }),
          stop('s3', 'Luxor Temple Sunset Walk', 'heritage', '16:30', '18:30', {
            location: 'Luxor · Illuminated Monument',
            description: 'Witness the transformation as daylight fades and illuminated pylons create dramatic shadows along the newly restored Avenue of Sphinxes.',
            chips: [{ icon: 'wb_sunny', label: 'Golden Hour' }, { icon: 'person', label: 'Guide: Tarek Mansour assigned', tone: 'brand' }],
            info: { icon: 'verified', text: 'Egyptology License #LX-4482', extra: 'Photography pass included' },
            action: { icon: 'chat', label: 'Contact Guide', to: paths.guideChat.replace(':id', 'tarek-mansour') },
          }),
        ],
      },
      {
        id: 'd2', title: 'West Bank Tombs', icon: 'temple_hindu', date: date(1), weather: '33°C Sunny', budgetEgp: 1100,
        stops: [
          stop('s4', 'Valley of the Kings', 'monument', '07:30', '10:00', {
            location: 'Luxor · Royal Tombs',
            description: 'Enter three of the royal tombs at opening time, when the painted corridors are cool and quiet.',
            chips: [{ icon: 'wb_twilight', label: 'Early Entry' }],
            transfer: { mode: 'car', minutes: 15, distanceKm: 7.2 },
          }),
          stop('s5', 'Temple of Hatshepsut', 'monument', '10:30', '12:00', {
            location: 'Luxor · Mortuary Temple',
            description: 'Walk the three terraced colonnades carved into the cliffs of Deir el-Bahari.',
            transfer: { mode: 'car', minutes: 20, distanceKm: 9.6 },
          }),
          stop('s6', 'Medinet Habu', 'heritage', '14:30', '16:30', {
            location: 'Luxor · Mortuary Temple of Ramesses III',
            description: 'Well-preserved reliefs and far fewer visitors than the main West Bank sites.',
            chips: [{ icon: 'groups', label: 'Low Crowds' }],
          }),
        ],
      },
      {
        id: 'd3', title: 'Nile Sailing & Temples', icon: 'kayaking', date: date(2), weather: '30°C Clear', budgetEgp: 900,
        stops: [
          stop('s7', 'Sunrise Felucca Sail', 'activity', '06:30', '08:30', {
            location: 'Luxor · Nile', description: 'Sail past the West Bank at first light with a local captain.', chips: [{ icon: 'wb_twilight', label: 'Sunrise' }],
            transfer: { mode: 'boat', minutes: 25, distanceKm: 4.1 },
          }),
          stop('s8', 'Banana Island Lunch', 'dining', '12:00', '13:30', { location: 'Luxor · Banana Island', description: 'A shaded garden lunch on the river.' }),
          stop('s9', 'Luxor Museum', 'museum', '15:30', '17:30', { location: 'Luxor · Curated Antiquities', description: 'A compact, well-lit collection that rewards a slow visit.' }),
        ],
      },
      {
        id: 'd4', title: 'Edfu & Kom Ombo', icon: 'history_edu', date: date(3), weather: '32°C Sunny', budgetEgp: 1250,
        stops: [
          stop('s10', 'Temple of Horus at Edfu', 'monument', '09:00', '11:00', { location: 'Edfu · Ptolemaic Temple', description: 'One of the best-preserved temples in Egypt.', transfer: { mode: 'car', minutes: 55, distanceKm: 60 } }),
          stop('s11', 'Kom Ombo Temple', 'heritage', '14:00', '15:30', { location: 'Kom Ombo · Double Temple', description: 'A temple shared by two gods, set right on the riverbank.' }),
        ],
      },
      {
        id: 'd5', title: 'Aswan High Dam', icon: 'water_drop', date: date(4), weather: '35°C Sunny', budgetEgp: 950,
        stops: [
          stop('s12', 'Aswan High Dam', 'heritage', '09:00', '10:00', { location: 'Aswan · Lake Nasser', description: 'Viewpoint over the dam and the lake behind it.', transfer: { mode: 'car', minutes: 15, distanceKm: 8 } }),
          stop('s13', 'Philae Temple', 'monument', '11:00', '13:00', { location: 'Aswan · Island Sanctuary', description: 'Reach the island of Isis by motorboat.', transfer: { mode: 'boat', minutes: 20, distanceKm: 6 } }),
          stop('s14', 'Nubian Village Visit', 'heritage', '16:00', '18:00', { location: 'Aswan · Nubian Village', description: 'Tea, henna and a walk through the painted houses.' }),
        ],
      },
      {
        id: 'd6', title: 'Departure', icon: 'flight_takeoff', date: date(5), weather: '34°C Sunny', budgetEgp: 400,
        stops: [stop('s15', 'Luxor Souq Walk', 'activity', '10:00', '11:30', { location: 'Luxor · Old Market', description: 'Last-minute shopping before the airport transfer.' })],
      },
    ],
  },
]

function changeJourney(id: string, change: (journey: Journey) => Journey) {
  sample = sample.map((journey) => (journey.id === id ? change(journey) : journey))
}
const changeDay = (journeyId: string, dayId: string, change: (day: JourneyDay) => JourneyDay) =>
  changeJourney(journeyId, (journey) => ({ ...journey, days: journey.days.map((day) => (day.id === dayId ? change(day) : day)) }))
const changeStops = (journeyId: string, change: (stops: Stop[]) => Stop[]) =>
  changeJourney(journeyId, (journey) => ({ ...journey, days: journey.days.map((day) => ({ ...day, stops: change(day.stops) })) }))

export async function getActiveJourney(): Promise<Journey | null> {
  if (USE_MOCKS) return mockResponse(sample[0] ?? null)
  try {
    return (await api.get<Journey>('/journeys/active')).data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

export async function getJourney(id: string): Promise<Journey> {
  if (USE_MOCKS) {
    const journey = sample.find((item) => item.id === id)
    if (!journey) throw new Error('Journey not found')
    return mockResponse(journey)
  }
  return (await api.get<Journey>(`/journeys/${id}`)).data
}

export async function removeStop(journeyId: string, stopId: string): Promise<void> {
  if (USE_MOCKS) {
    changeStops(journeyId, (stops) => stops.filter((item) => item.id !== stopId))
    return mockResponse(undefined, 250)
  }
  await api.delete(`/journeys/${journeyId}/stops/${stopId}`)
}

export async function updateStopTimes(journeyId: string, stopId: string, times: StopTimes): Promise<void> {
  if (USE_MOCKS) {
    changeStops(journeyId, (stops) => stops.map((item) => (item.id === stopId ? { ...item, ...times } : item)))
    return mockResponse(undefined, 250)
  }
  await api.patch(`/journeys/${journeyId}/stops/${stopId}`, times)
}

export async function addStop(journeyId: string, dayId: string, input: NewStop): Promise<void> {
  if (USE_MOCKS) {
    changeDay(journeyId, dayId, (day) => {
      const added = stop(crypto.randomUUID(), input.name, 'activity', input.startTime, input.endTime)
      return { ...day, stops: [...day.stops, added] }
    })
    return mockResponse(undefined, 250)
  }
  await api.post(`/journeys/${journeyId}/days/${dayId}/stops`, input)
}

/** direction -1 moves the stop earlier in the day, 1 moves it later */
export async function moveStop(journeyId: string, dayId: string, stopId: string, direction: -1 | 1): Promise<void> {
  if (USE_MOCKS) {
    changeDay(journeyId, dayId, (day) => {
      const index = day.stops.findIndex((item) => item.id === stopId)
      const target = index + direction
      if (index < 0 || target < 0 || target >= day.stops.length) return day
      const stops = [...day.stops]
      ;[stops[index], stops[target]] = [stops[target], stops[index]]
      return { ...day, stops }
    })
    return mockResponse(undefined, 150)
  }
  await api.post(`/journeys/${journeyId}/days/${dayId}/stops/${stopId}/move`, { direction })
}

export async function addDay(journeyId: string): Promise<void> {
  if (USE_MOCKS) {
    changeJourney(journeyId, (journey) => {
      const last = journey.days.at(-1)
      const day: JourneyDay = { id: crypto.randomUUID(), title: 'Free Day', icon: 'event', date: addDays(last?.date ?? start, 1), budgetEgp: 0, stops: [] }
      return { ...journey, days: [...journey.days, day] }
    })
    return mockResponse(undefined, 250)
  }
  await api.post(`/journeys/${journeyId}/days`)
}

/** Asks the assistant to rebuild the itinerary using the user's request */
export async function regenerateJourney(journeyId: string, prompt: string): Promise<void> {
  if (USE_MOCKS) return mockResponse(undefined, 1000)
  await api.post(`/journeys/${journeyId}/regenerate`, { prompt })
}
