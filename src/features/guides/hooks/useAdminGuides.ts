import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAdminGuides, updateGuideStatus } from '../api/admin'
import type { AdminGuideFilters } from '../types'
import { guideKeys } from './keys'

export const useAdminGuides = (filters: AdminGuideFilters) =>
  useQuery({ queryKey: guideKeys.adminList(filters), queryFn: () => getAdminGuides(filters), placeholderData: keepPreviousData })

export function useUpdateGuideStatus() {
  const client = useQueryClient()
  // A status change also changes what travelers see, so every guide list and profile is refreshed
  return useMutation({ mutationFn: updateGuideStatus, onSuccess: () => client.invalidateQueries({ queryKey: guideKeys.all }) })
}
