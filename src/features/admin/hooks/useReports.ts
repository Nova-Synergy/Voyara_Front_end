import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reportsApi, type ReportAction, type ReportFilters } from '../api/reports'
import { USE_MOCKS } from '@/lib/mock'

const KEY = ['admin', 'reports'] as const

export const useReports = (filters: ReportFilters) =>
  useQuery({ queryKey: [...KEY, 'list', filters], queryFn: () => reportsApi.list(filters), placeholderData: keepPreviousData })

export const useReportSummary = () => useQuery({ queryKey: [...KEY, 'summary'], queryFn: reportsApi.summary, enabled: USE_MOCKS })

export function useReportAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (v: { ids: string[]; action: ReportAction }) => reportsApi.act(v.ids, v.action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
