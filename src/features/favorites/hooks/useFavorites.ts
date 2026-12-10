import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getFavorites, removeFavorite } from '../api/favorites'

const queryKey = ['favorites']

export const useFavorites = () => useQuery({ queryKey, queryFn: getFavorites })

export function useRemoveFavorite() {
  const client = useQueryClient()
  return useMutation({ mutationFn: removeFavorite, onSuccess: () => client.invalidateQueries({ queryKey }) })
}
