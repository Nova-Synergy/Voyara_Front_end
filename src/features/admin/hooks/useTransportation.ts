import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { transportationApi, type TransitInput } from '../api/transportation'

const KEY = ['admin', 'transportation'] as const

export const useTransportation = () => useQuery({ queryKey: KEY, queryFn: transportationApi.list })

export function useSaveTransit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (v: { id?: string; input: TransitInput }) => (v.id ? transportationApi.update(v.id, v.input) : transportationApi.create(v.input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
