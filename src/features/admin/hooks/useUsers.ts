import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usersApi, type AdminUserFilters } from '../api/users'

const KEY = ['admin', 'users'] as const

export const useAdminUsers = (filters: AdminUserFilters) =>
  useQuery({ queryKey: [...KEY, 'list', filters], queryFn: () => usersApi.list(filters), placeholderData: keepPreviousData })

export const useAdminUser = (id: string | null) =>
  useQuery({ queryKey: [...KEY, 'details', id], queryFn: () => usersApi.get(id as string), enabled: id !== null })

/** The signed-in admin, for the header menu. */
export const useCurrentAdmin = () =>
  useQuery({ queryKey: ['admin', 'me'], queryFn: usersApi.me, staleTime: 5 * 60_000 })

export interface UserChanges {
  id: string
  /** undefined = leave the account state alone */
  isActive?: boolean
  addRoles: string[]
  removeRoles: string[]
}

/**
 * Applies the admin's edits one call at a time (the backend has one endpoint per change). Roles are granted
 * before they are withdrawn so a user is never left without a role halfway, and the account state goes last.
 * It stops at the first failure and always refreshes the cache, so the screen shows what really happened.
 */
export function useUpdateAdminUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, isActive, addRoles, removeRoles }: UserChanges) => {
      for (const role of addRoles) await usersApi.assignRole(id, role)
      for (const role of removeRoles) await usersApi.removeRole(id, role)
      if (isActive === true) await usersApi.activate(id)
      if (isActive === false) await usersApi.deactivate(id)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
