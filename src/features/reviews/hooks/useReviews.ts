import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteReview, getMyReviews, getReviewTarget, saveReview } from '../api/reviews'

const queryKey = ['reviews', 'mine']

export const useReviewTarget = (id: string) => useQuery({ queryKey: ['reviews', 'target', id], queryFn: () => getReviewTarget(id) })
export const useMyReviews = () => useQuery({ queryKey, queryFn: getMyReviews })

export function useSaveReview() {
  const client = useQueryClient()
  return useMutation({ mutationFn: saveReview, onSuccess: () => client.invalidateQueries({ queryKey }) })
}

export function useDeleteReview() {
  const client = useQueryClient()
  return useMutation({ mutationFn: deleteReview, onSuccess: () => client.invalidateQueries({ queryKey }) })
}
