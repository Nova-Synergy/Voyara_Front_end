import { useMutation, useQuery } from '@tanstack/react-query'
import { getReportTarget, submitReport } from '../api/reports'
import type { ReportTargetType } from '../types'

export const useReportTarget = (type: ReportTargetType, id: string) =>
  useQuery({ queryKey: ['reports', 'target', type, id], queryFn: () => getReportTarget(type, id) })

export const useSubmitReport = () => useMutation({ mutationFn: submitReport })
