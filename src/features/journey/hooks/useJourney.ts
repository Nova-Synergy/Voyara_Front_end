import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJourney, regenerateJourney, removeStop } from '../api/journey'

export const journeyKey = ['journey']

export const useJourney = () => useQuery({ queryKey: journeyKey, queryFn: getJourney })

export function useRemoveStop() {
  const client = useQueryClient()
  return useMutation({ mutationFn: removeStop, onSuccess: () => client.invalidateQueries({ queryKey: journeyKey }) })
}

export function useRegenerateJourney() {
  const client = useQueryClient()
  return useMutation({ mutationFn: regenerateJourney, onSuccess: (journey) => client.setQueryData(journeyKey, journey) })
}
