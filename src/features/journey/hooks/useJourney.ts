import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDay, addStop, getActiveJourney, getJourney, moveStop, regenerateJourney, removeStop, updateStopTimes } from '../api/journey'
import type { NewStop, StopTimes } from '../types'

// Every journey query starts with 'journey', so one invalidation refreshes both pages
const root = ['journey']

export const useActiveJourney = () => useQuery({ queryKey: [...root, 'active'], queryFn: getActiveJourney })
export const useJourney = (id: string) => useQuery({ queryKey: [...root, id], queryFn: () => getJourney(id) })

function useJourneyMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: root }) })
}

export const useRemoveStop = (journeyId: string) => useJourneyMutation((stopId: string) => removeStop(journeyId, stopId))

export const useUpdateStopTimes = (journeyId: string) =>
  useJourneyMutation(({ stopId, times }: { stopId: string; times: StopTimes }) => updateStopTimes(journeyId, stopId, times))

export const useAddStop = (journeyId: string) =>
  useJourneyMutation(({ dayId, input }: { dayId: string; input: NewStop }) => addStop(journeyId, dayId, input))

export const useMoveStop = (journeyId: string, dayId: string) =>
  useJourneyMutation(({ stopId, direction }: { stopId: string; direction: -1 | 1 }) => moveStop(journeyId, dayId, stopId, direction))

export const useAddDay = (journeyId: string) => useJourneyMutation(() => addDay(journeyId))

export const useRegenerate = (journeyId: string) => useJourneyMutation((prompt: string) => regenerateJourney(journeyId, prompt))
