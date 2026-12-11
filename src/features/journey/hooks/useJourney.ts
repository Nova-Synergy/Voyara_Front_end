import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDay, addStop, getJourney, regenerateJourney, removeStop } from '../api/journey'

export const journeyKey = ['journey']

export const useJourney = (id?: string, enabled = true) => useQuery({
  queryKey: id ? [...journeyKey, id] : journeyKey,
  queryFn: () => getJourney(id),
  enabled,
})

export function useAddStop(journeyId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ dayId, input }: { dayId: string; input: { name: string; startTime: string; endTime: string } }) => addStop(journeyId, dayId, input),
    onSuccess: (journey) => {
      client.setQueryData(journeyKey, journey)
      if (journeyId) client.setQueryData([...journeyKey, journeyId], journey)
    },
  })
}

export function useAddDay(journeyId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => addDay(journeyId),
    onSuccess: (journey) => client.setQueryData(journeyId ? [...journeyKey, journeyId] : journeyKey, journey),
  })
}

export function useRemoveStop() {
  const client = useQueryClient()
  return useMutation({ mutationFn: removeStop, onSuccess: () => client.invalidateQueries({ queryKey: journeyKey }) })
}

export function useRegenerateJourney() {
  const client = useQueryClient()
  return useMutation({ mutationFn: regenerateJourney, onSuccess: (journey) => client.setQueryData(journeyKey, journey) })
}

export function useRegenerate(journeyId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (prompt: string) => regenerateJourney(prompt),
    onSuccess: (journey) => client.setQueryData(journeyId ? [...journeyKey, journeyId] : journeyKey, journey),
  })
}
