import { useMutation, useQuery } from '@tanstack/react-query'
import { getReportTarget, submitReport } from '../api/reports'
import type { ReportTargetType } from '../types'

export const useReportTarget = (type: ReportTargetType, id: string, enabled = true) =>
  useQuery({ queryKey: ['reports', 'target', type, id], queryFn: () => getReportTarget(type, id), enabled })

export const useSubmitReport = () => useMutation({ mutationFn: submitReport })
