import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMySuggestions, submitSuggestion } from '../api/suggestions'

const queryKey = ['places', 'suggestions', 'mine']

export const useMySuggestions = () => useQuery({ queryKey, queryFn: getMySuggestions })

export function useSubmitSuggestion() {
  const client = useQueryClient()
  return useMutation({ mutationFn: submitSuggestion, onSuccess: () => client.invalidateQueries({ queryKey }) })
}
