import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelRequest, createRequest, getGuide, getGuides, getMyRequests, getRequestForGuide } from '../api/guides'
import type { GuideFilters } from '../types'
import { guideKeys } from './keys'

export const useGuides = (filters: GuideFilters) =>
  useQuery({ queryKey: guideKeys.list(filters), queryFn: () => getGuides(filters), placeholderData: keepPreviousData })

export const useGuide = (id: string) => useQuery({ queryKey: guideKeys.detail(id), queryFn: () => getGuide(id) })

/** The signed-in user's latest request to one guide. Pass enabled=false for visitors. */
export const useRequestForGuide = (guideId: string, enabled: boolean) =>
  useQuery({ queryKey: guideKeys.requestFor(guideId), queryFn: () => getRequestForGuide(guideId), enabled, refetchInterval: (query) => (query.state.data?.status === 'pending' ? 5000 : false) })

export const useMyRequests = (enabled = true) =>
  useQuery({ queryKey: guideKeys.myRequests, queryFn: getMyRequests, enabled, refetchInterval: (query) => (query.state.data?.some((request) => request.status === 'pending') ? 5000 : false) })

/** Refreshes every request view (profile page, journey panel, chat) after a change */
function useRefreshRequests() {
  const client = useQueryClient()
  return () => Promise.all([
    client.invalidateQueries({ queryKey: ['guides', 'request'] }),
    client.invalidateQueries({ queryKey: guideKeys.myRequests }),
  ])
}

export function useCreateRequest() {
  const refresh = useRefreshRequests()
  return useMutation({ mutationFn: createRequest, onSuccess: refresh })
}

export function useCancelRequest() {
  const refresh = useRefreshRequests()
  return useMutation({ mutationFn: cancelRequest, onSuccess: refresh })
}
