import { USE_MOCKS, mockResponse as delay } from '@/lib/mock'

export const TRANSIT_TYPES = ['metro', 'bus', 'taxi', 'rideHail', 'boat', 'private', 'tram'] as const
export const TRANSIT_CITIES = ['cairo', 'alexandria', 'luxor', 'aswan', 'redSea'] as const
export type TransitType = (typeof TRANSIT_TYPES)[number]
export type TransitCity = (typeof TRANSIT_CITIES)[number]

export interface TransitEntry {
  id: string
  type: TransitType
  name: string
  city: TransitCity
  zoneDetail: string
  description: string
  minRate: number
  maxRate: number
  unit: string
  hours: string
  nodes: string[]
  notes: string
  active: boolean
}

export type TransitInput = Omit<TransitEntry, 'id'>

const unavailable = (): never => { throw new Error('Transportation admin data uses fields the backend does not provide; this screen is unavailable until its form is aligned.') }
const real = {
  list: (): Promise<TransitEntry[]> => Promise.reject(unavailable()),
  create: (_input: TransitInput): Promise<TransitEntry> => Promise.reject(unavailable()),
  update: (_id: string, _input: TransitInput): Promise<TransitEntry> => Promise.reject(unavailable()),
}

let mockEntries: TransitEntry[] = [
  { id: 'TR-1', type: 'metro', name: 'Cairo Metro', city: 'cairo', zoneDetail: '84 operational stations', description: 'Lines 1, 2 and 3 network across Greater Cairo with tiered tickets.', minRate: 8, maxRate: 20, unit: 'per tiered trip', hours: '05:00 AM – 12:30 AM', nodes: ['Sadat', 'Attaba', 'Nasser'], notes: 'Women-only carriages are marked on the platform.', active: true },
  { id: 'TR-2', type: 'taxi', name: 'Regulated White Taxi', city: 'cairo', zoneDetail: 'Mandatory electronic meter', description: 'Official metered white taxis in Cairo and Giza.', minRate: 20, maxRate: 20, unit: 'base + 4.5 EGP / km', hours: '24 Hours Continuous', nodes: [], notes: 'Insist on the meter before departure.', active: true },
  { id: 'TR-3', type: 'boat', name: 'Municipal Felucca', city: 'luxor', zoneDetail: 'East Bank, West Bank, Banana Is.', description: 'Regulated public and tourist felucca sailings across the Nile with fixed municipal hourly tariffs.', minRate: 150, maxRate: 250, unit: 'per hour', hours: '06:00 AM – 08:30 PM', nodes: ['Dock 1: Luxor East Bank Corniche', 'Dock 2: West Bank Al-Bairat', 'Dock 3: Banana Island Pier'], notes: 'All captains must carry a valid Nile River Authority maritime license and certified life vests. Fixed tariff placard must be visible on the mast.', active: true },
  { id: 'TR-4', type: 'bus', name: 'AC SuperJet / GoBus', city: 'cairo', zoneDetail: 'Cairo – Luxor – Hurghada', description: 'Intercity highway coach with hourly timetable.', minRate: 180, maxRate: 420, unit: 'per seat booking', hours: 'Hourly Timetable', nodes: ['Almaza Terminal', 'Luxor Terminal'], notes: '', active: true },
  { id: 'TR-5', type: 'private', name: 'Licensed Van / Convoy', city: 'aswan', zoneDetail: 'Philae Port, High Dam, Temple', description: 'Tourist police convoy-synchronised private transfers.', minRate: 1200, maxRate: 1800, unit: 'per convoy day', hours: '04:00 AM – 06:00 PM', nodes: ['Philae Port', 'High Dam', 'Abu Simbel'], notes: '', active: true },
  { id: 'TR-6', type: 'tram', name: 'Alexandria Tramway', city: 'alexandria', zoneDetail: 'Corniche & Downtown corridor', description: 'Ramleh and Al Madina tram lines.', minRate: 5, maxRate: 10, unit: 'per standard ticket', hours: '06:00 AM – 11:30 PM', nodes: ['Ramleh Station', 'Sidi Gaber'], notes: 'Under scheduled maintenance.', active: false },
]

const mock = {
  list: () => delay([...mockEntries]),
  create: (input: TransitInput) => {
    const entry = { ...input, id: `TR-${Date.now()}` }
    mockEntries = [...mockEntries, entry]
    return delay(entry)
  },
  update: (id: string, input: TransitInput) => {
    const entry = { ...input, id }
    mockEntries = mockEntries.map((e) => (e.id === id ? entry : e))
    return delay(entry)
  },
}

export const transportationApi = USE_MOCKS ? mock : real
