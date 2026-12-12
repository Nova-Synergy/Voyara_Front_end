import { api } from '@/api/client'

export interface CityTransportRow {
  id: string; cityId: string; transportTypeId: number; transportTypeCode: string; transportTypeName: string
  description: string; approxCost: number; currency: string; operatingHours: string; routeCount: number; lastUpdatedAt: string | null
}
export interface CityTransportDetails extends CityTransportRow { safetyInfo: string; routes: Array<{ id: string; name: string; description: string; fare: number | null; stations: Array<{id: string; name: string; latitude: number; longitude: number}> }>; destinationIds: string[] }
export interface CityTransportCreate { cityId: string; transportTypeId: number; description: string; approxCost: number; currency: string; operatingHours: string; safetyInfo: string }
export interface TransportTypeReference { id: number; code: string; name: string }
export interface CityReference { id: string; countryId: number; isActive: boolean }
export type CityTransportUpdate = Omit<CityTransportCreate, 'cityId' | 'transportTypeId'>
interface Page<T> { items: T[]; page: number; pageSize: number; totalCount: number }
export const transportationLiveApi = {
  types: async () => (await api.get<TransportTypeReference[]>('/transportations/types')).data,
  cities: async () => (await api.get<CityReference[]>('/admin/cities', { params: { isActive: true } })).data,
  list: async () => (await api.get<Page<CityTransportRow>>('/transportations', { params: { page: 1, pageSize: 100 } })).data,
  get: async (id: string) => (await api.get<CityTransportDetails>(`/transportations/${id}`)).data,
  create: async (input: CityTransportCreate) => (await api.post<{id: string}>('/transportations', input)).data,
  update: async (id: string, input: CityTransportUpdate) => { await api.put(`/transportations/${id}`, input) },
}
