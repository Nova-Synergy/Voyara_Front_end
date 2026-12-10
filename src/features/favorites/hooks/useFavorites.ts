import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addFavorite, getFavorites, removeFavorite } from '../api/favorites'

const queryKey = ['favorites']

export const useFavorites = (enabled = true) => useQuery({ queryKey, queryFn: getFavorites, enabled })

export function useAddFavorite() {
  const client = useQueryClient()
  return useMutation({ mutationFn: addFavorite, onSuccess: () => client.invalidateQueries({ queryKey }) })
}

export function useRemoveFavorite() {
  const client = useQueryClient()
  return useMutation({ mutationFn: removeFavorite, onSuccess: () => client.invalidateQueries({ queryKey }) })
}
