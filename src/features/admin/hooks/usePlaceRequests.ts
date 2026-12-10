import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { placeRequestsApi, type PlaceDecisionInput, type PlaceRequestFilters } from '../api/placeRequests'

const KEY = ['admin', 'place-requests'] as const

export const usePlaceRequests = (filters: PlaceRequestFilters) =>
  useQuery({ queryKey: [...KEY, 'list', filters], queryFn: () => placeRequestsApi.list(filters), placeholderData: keepPreviousData })

export const usePlaceRequestCounts = () => useQuery({ queryKey: [...KEY, 'counts'], queryFn: placeRequestsApi.counts })

export function usePlaceDecision() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: (input: PlaceDecisionInput) => placeRequestsApi.decide(input), onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) })
}
