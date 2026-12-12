import { api } from '@/api/client'
import { UserFacingError } from '@/api/errors'
import { USE_MOCKS, mockResponse as delay } from '@/lib/mock'
import { cityIdOf, cityNameOf, citySlugOf, loadCities } from './geo'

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

/** CityTransportListItemDto from GET /transportations. */
interface TransportListItem {
  id: string
  cityId: string
  transportTypeId: number
  transportTypeCode: string
  transportTypeName: string
  description: string
  approxCost: number
  currency: string
  operatingHours: string
  routeCount: number
}

/** CityTransportDetailsDto from GET /transportations/{id} (only what this screen reads). */
interface TransportDetails {
  safetyInfo: string
  routes: Array<{ stations: Array<{ name: string }> }>
}

interface TransportTypeReference {
  id: number
  code: string
  name: string
}

interface BackendPage<T> {
  items: T[]
  totalCount: number
  pageSize: number
}

/** Backend transport type codes (TransportTypeConfiguration) against the types this screen offers. */
const TYPE_BY_CODE: Record<string, TransitType> = { METRO: 'metro', BUS: 'bus', MICROBUS: 'bus', TAXI: 'taxi', RIDE_HAILING: 'rideHail', TRAM: 'tram' }
const CODE_BY_TYPE: Partial<Record<TransitType, string>> = { metro: 'METRO', bus: 'BUS', taxi: 'TAXI', rideHail: 'RIDE_HAILING', tram: 'TRAM' }

/** The currency of every entry loaded, so an edit keeps it (the form has no currency field). */
const currencyById = new Map<string, string>()

async function fetchAllTransports(): Promise<TransportListItem[]> {
  const rows: TransportListItem[] = []
  for (let page = 1; ; page++) {
    const { data } = await api.get<BackendPage<TransportListItem>>('/transportations', { params: { page, pageSize: 100 } })
    rows.push(...data.items)
    if (data.items.length === 0 || page * data.pageSize >= data.totalCount) return rows
  }
}

/**
 * Matches TransportationsController. The API stores one record per transport type per city (description, approximate
 * cost, hours, safety tips and routes), so the screen's name, zone, fare range and active flag are derived:
 * there is no separate name, a single approximate cost and no active flag. Cities outside the five this screen
 * knows (the database also holds Amman and Dubai) are left out.
 */
const real = {
  list: async (): Promise<TransitEntry[]> => {
    const [rows, cities] = await Promise.all([fetchAllTransports(), loadCities()])
    const slugByCityId = new Map(cities.map((city) => [city.id, citySlugOf(city)] as const))
    const known = rows.filter((row) => slugByCityId.get(row.cityId))
    // The list rows carry no safety tips or stations, so read each record's details
    const details = await Promise.allSettled(known.map((row) => api.get<TransportDetails>(`/transportations/${row.id}`).then((r) => r.data)))
    return known.map((row, index): TransitEntry => {
      const detail = details[index]
      const full = detail.status === 'fulfilled' ? detail.value : undefined
      const city = slugByCityId.get(row.cityId) ?? 'cairo'
      currencyById.set(row.id, row.currency)
      return {
        id: row.id,
        type: TYPE_BY_CODE[row.transportTypeCode.toUpperCase()] ?? 'bus',
        name: `${cityNameOf(city)} ${row.transportTypeName}`,
        city,
        zoneDetail: `${row.routeCount} route${row.routeCount === 1 ? '' : 's'}`,
        description: row.description,
        minRate: row.approxCost,
        maxRate: row.approxCost,
        unit: `${row.currency} · approximate cost`,
        hours: row.operatingHours,
        nodes: [...new Set((full?.routes ?? []).flatMap((route) => route.stations.map((station) => station.name)))],
        notes: full?.safetyInfo ?? '',
        active: true,
      }
    })
  },
  create: async (input: TransitInput): Promise<TransitEntry> => {
    const [cities, types] = await Promise.all([loadCities(), api.get<TransportTypeReference[]>('/transportations/types').then((r) => r.data)])
    const cityId = cityIdOf(cities, input.city)
    if (!cityId) throw new UserFacingError(`${cityNameOf(input.city)} is not registered in the database yet, so transport cannot be added for it.`)
    const code = CODE_BY_TYPE[input.type]
    const transportTypeId = types.find((type) => type.code === code)?.id
    if (!transportTypeId) throw new UserFacingError('The API has no matching transport type for this entry. Choose metro, bus, taxi, ride-hailing or tram.')
    const { data } = await api.post<{ id: string }>('/transportations', {
      cityId,
      transportTypeId,
      description: input.description.trim() || input.name,
      approxCost: input.minRate,
      currency: 'EGP',
      operatingHours: input.hours,
      safetyInfo: input.notes,
    })
    currencyById.set(data.id, 'EGP')
    return { ...input, id: data.id }
  },
  // The city and the transport type of a record never change after it is created
  update: async (id: string, input: TransitInput): Promise<TransitEntry> => {
    await api.put(`/transportations/${id}`, {
      description: input.description.trim() || input.name,
      approxCost: input.minRate,
      currency: currencyById.get(id) ?? 'EGP',
      operatingHours: input.hours,
      safetyInfo: input.notes,
    })
    return { ...input, id }
  },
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
