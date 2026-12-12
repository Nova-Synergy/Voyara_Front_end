import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reviewsApi, type ReviewAction, type ReviewFilters } from '../api/reviews'

const KEY = ['admin', 'reviews'] as const

export const useReviews = (filters: ReviewFilters) =>
  useQuery({ queryKey: [...KEY, 'list', filters], queryFn: () => reviewsApi.list(filters), placeholderData: keepPreviousData })

export const useReviewCounts = () => useQuery({ queryKey: [...KEY, 'counts'], queryFn: reviewsApi.counts })

function useReviewMutation<V, R = unknown>(fn: (v: V) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) })
}

export const useReviewDecision = () => useReviewMutation((v: { id: string; action: ReviewAction; note: string }) => reviewsApi.decide(v.id, v.action, v.note))
export const useApproveReviews = () => useReviewMutation((ids: string[]) => reviewsApi.approveMany(ids))
export const useDeleteReview = () => useReviewMutation((id: string) => reviewsApi.remove(id))
export const useAutoClassify = () => useReviewMutation(() => reviewsApi.autoClassify())
