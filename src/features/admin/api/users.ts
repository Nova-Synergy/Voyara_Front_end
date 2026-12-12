import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'

/** Role names exactly as the backend issues and validates them (Voyara.Application.Abstractions.Authorization.Roles). */
export const ADMIN_USER_ROLES = ['Tourist', 'TourGuide', 'Admin'] as const
export type AdminUserRole = (typeof ADMIN_USER_ROLES)[number]

/** AdminUserListItemDto. Never carries authentication data. */
export interface AdminUserListItem {
  id: string
  fullName: string
  email: string
  isActive: boolean
  emailConfirmed: boolean
  roles: string[]
  createdAt: string | null
  nationality: string | null
}

/** AdminUserDetailsDto. `budget` is the BudgetLevel enum, serialized by the API as a number. */
export interface AdminUserDetails extends AdminUserListItem {
  preferredLanguage: string | null
  budget: number | string | null
  photoUrl: string | null
}

/** PagedResult<T>: the backend uses `page`, not `pageNumber`. */
export interface AdminUsersPage {
  items: AdminUserListItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export type AdminUserStatusFilter = '' | 'active' | 'inactive'

export interface AdminUserFilters {
  search: string
  role: '' | AdminUserRole
  status: AdminUserStatusFilter
  /** Two-letter nationality code, sent only when complete. */
  nationality: string
  /** yyyy-mm-dd from a date input. */
  createdFrom: string
  createdTo: string
  page: number
  pageSize: number
}

/** GET /users/me: the signed-in account (used for the admin header). */
export interface CurrentUser {
  id: string
  fullName: string
  email: string
  emailConfirmed: boolean
  roles: string[]
  createdAt: string | null
}

function toParams(f: AdminUserFilters) {
  const params: Record<string, string | number | boolean> = { page: f.page, pageSize: f.pageSize }
  if (f.search.trim()) params.search = f.search.trim()
  if (f.role) params.role = f.role
  if (f.status) params.isActive = f.status === 'active'
  if (f.nationality.trim().length === 2) params.nationality = f.nationality.trim().toUpperCase()
  if (f.createdFrom) params.createdFrom = `${f.createdFrom}T00:00:00.000Z`
  if (f.createdTo) params.createdTo = `${f.createdTo}T23:59:59.999Z`
  return params
}

/** Contract: AdminUsersController (api/v1/admin/users), AdminOnly policy on the server. */
export const usersApi = {
  list: (filters: AdminUserFilters) =>
    api.get<AdminUsersPage>('/admin/users', { params: toParams(filters) }).then((r) => r.data),
  get: (id: string) => api.get<AdminUserDetails>(`/admin/users/${id}`).then((r) => r.data),
  activate: (id: string) => api.post(`/admin/users/${id}/activate`).then(() => undefined),
  deactivate: (id: string) => api.post(`/admin/users/${id}/deactivate`).then(() => undefined),
  assignRole: (id: string, roleName: string) =>
    api.post(`/admin/users/${id}/roles`, { roleName }).then(() => undefined),
  removeRole: (id: string, roleName: string) =>
    api.delete(`/admin/users/${id}/roles/${encodeURIComponent(roleName)}`).then(() => undefined),
  me: (): Promise<CurrentUser> =>
    USE_MOCKS
      ? mockResponse({ id: 'mock-admin', fullName: 'Sherif Ashour', email: 'admin@voyara.demo', emailConfirmed: true, roles: ['Admin'], createdAt: null })
      : api.get<CurrentUser>('/users/me').then((r) => r.data),
}
