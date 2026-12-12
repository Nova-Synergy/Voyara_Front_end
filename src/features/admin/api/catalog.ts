import { api } from '@/api/client'
import { citySlugOf, cityNameOf, type AdminCity } from './geo'

/** Admin catalog endpoints: destinations, categories, countries and cities (all AdminOnly on the server). */

export const DESTINATION_STATUSES = ['Draft', 'Published', 'Archived'] as const
export type DestinationStatus = (typeof DESTINATION_STATUSES)[number]

export interface AdminDestination {
  id: string
  name: string
  description: string | null
  status: DestinationStatus
  cityId: string
  categoryId: string
  estimatedVisitMinutes: number
  latitude: number
  longitude: number
  averageRating: number
  reviewCount: number
}

export interface Page<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface Translation {
  languageCode: string
  name: string
  description: string | null
  cultureNotes: string | null
}

export interface DestinationDetailsInput {
  cityId: string
  categoryId: string
  estimatedVisitMinutes: number
  latitude: number
  longitude: number
}

export interface Category {
  id: string
  code: string
  icon: string
  isActive: boolean
}

export interface Country {
  id: number
  isoCode: string
  defaultCurrency: string
  timeZone: string
  isActive: boolean
}

export type City = AdminCity

const DESTINATIONS = '/admin/AdminDestinations'

export const destinationsAdminApi = {
  list: (params: { search?: string; status?: DestinationStatus; page: number; pageSize: number }) =>
    api.get<Page<AdminDestination>>(DESTINATIONS, { params }).then((r) => r.data),
  get: (id: string) => api.get<AdminDestination>(`${DESTINATIONS}/${id}`).then((r) => r.data),
  /** Creates a draft with its English text and returns the new id. */
  create: (input: DestinationDetailsInput & { name: string; description: string | null; cultureNotes: string | null }) =>
    api.post<string>(DESTINATIONS, { ...input, languageCode: 'en' }).then((r) => r.data),
  update: (id: string, input: DestinationDetailsInput) => api.put(`${DESTINATIONS}/${id}`, { id, ...input }).then(() => undefined),
  publish: (id: string) => api.post(`${DESTINATIONS}/${id}/publish`).then(() => undefined),
  archive: (id: string) => api.post(`${DESTINATIONS}/${id}/archive`).then(() => undefined),
  translations: (id: string) => api.get<Translation[]>(`/admin/destinations/${id}/translations`).then((r) => r.data),
  setTranslation: (id: string, t: Translation) =>
    api.put(`/admin/destinations/${id}/translations/${t.languageCode}`, { destinationId: id, ...t }).then(() => undefined),
}

export const categoriesAdminApi = {
  list: () => api.get<Category[]>('/admin/categories').then((r) => r.data),
  /** New categories are created hidden on the server, so activate right away when asked to. */
  create: async (input: { code: string; icon: string; isActive: boolean }) => {
    const { data: id } = await api.post<string>('/admin/categories', { code: input.code, icon: input.icon })
    if (input.isActive) await api.patch(`/admin/categories/${id}/activate`)
  },
  update: (id: string, input: { icon: string; isActive: boolean }) => api.put(`/admin/categories/${id}`, { id, ...input }).then(() => undefined),
  setActive: (id: string, active: boolean) =>
    (active ? api.patch(`/admin/categories/${id}/activate`) : api.delete(`/admin/categories/${id}`)).then(() => undefined),
}

export const countriesAdminApi = {
  list: () => api.get<Country[]>('/admin/countries').then((r) => r.data),
  create: (input: { isoCode: string; defaultCurrency: string; timeZone: string }) => api.post('/admin/countries', input).then(() => undefined),
  update: (id: number, input: { defaultCurrency: string; timeZone: string }) => api.put(`/admin/countries/${id}`, { id, ...input }).then(() => undefined),
  setActive: (id: number, active: boolean) => api.patch(`/admin/countries/${id}/${active ? 'activate' : 'deactivate'}`).then(() => undefined),
}

export const citiesAdminApi = {
  list: () => api.get<City[]>('/admin/cities').then((r) => r.data),
  create: (input: { countryId: number; latitude: number; longitude: number }) => api.post('/admin/cities', input).then(() => undefined),
  update: (id: string, input: { latitude: number; longitude: number }) => api.put(`/admin/cities/${id}`, { id, ...input }).then(() => undefined),
  setActive: (id: string, active: boolean) => api.patch(`/admin/cities/${id}/${active ? 'activate' : 'deactivate'}`).then(() => undefined),
}

/** The API stores no city names: known cities are recognised by coordinates, the rest show their coordinates. */
export function cityLabel(city: City): string {
  const slug = citySlugOf(city)
  return slug ? cityNameOf(slug) : `${city.latitude.toFixed(2)}, ${city.longitude.toFixed(2)}`
}

export const categoryLabel = (category: Category) => category.code.charAt(0).toUpperCase() + category.code.slice(1)
