import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reportsApi, type ReportAction, type ReportFilters } from '../api/reports'

const KEY = ['admin', 'reports'] as const

export const useReports = (filters: ReportFilters) =>
  useQuery({ queryKey: [...KEY, 'list', filters], queryFn: () => reportsApi.list(filters), placeholderData: keepPreviousData })

export function useReportAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: string; action: ReportAction }) => reportsApi.act(v.id, v.action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
