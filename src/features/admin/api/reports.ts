import { api } from '@/api/client'
import { type BackendPagedResult, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type ReportTarget = string
export type ReportViolation = 'inaccurateLogistics' | 'guidelineBreach' | 'spam' | 'offensive'
export type ReportStatus = 'pending' | 'investigating' | 'actionTaken' | 'resolved'
export type MockReportStatus = ReportStatus | 'dismissed'
export type ReportAction = 'investigate' | 'dismiss' | 'hide' | 'delete' | 'warn' | 'suspend' | 'recordOutcome' | 'outcome' | 'resolve'
export interface AdminReport {
  id: string; targetType: ReportTarget; targetTitle: string; targetRef: string; region: string
  violation?: ReportViolation; reason: string; reportedAt: string; status: MockReportStatus
  availableActions?: string[]
}
interface BackendReport {
  id: string
  targetType: number | string
  targetId: string
  reason: string
  comment: string | null
  status: number | string
  createdAt: string | null
  availableActions: Array<number | string> | null
}

export interface ReportFilters {
  search: string
  violation: ReportViolation | ''
  status: MockReportStatus | ''
  targetType: ReportTarget | ''
  page: number
  pageSize: number
}

export interface ReportSummary {
  pending: number
  pendingToday: number
  actionTaken: number
  logisticsDisputes: number
  resolved: number
  slaPercent: number
}

const TARGET_NAMES = ['review', 'user', 'guide', 'destination', 'content'] as const
const REPORT_STATUSES: readonly ReportStatus[] = ['pending', 'investigating', 'actionTaken', 'resolved']
const REPORT_STATUS_ALIASES: Record<string, ReportStatus> = {
  reported: 'pending',
  pending: 'pending',
  investigation: 'investigating',
  investigating: 'investigating',
  actiontaken: 'actionTaken',
  resolved: 'resolved',
}
const MODERATION_ACTIONS = ['hide', 'delete', 'warn', 'suspend'] as const
const ACTION_VALUES: Record<string, number> = { hide: 0, delete: 1, warn: 2, suspend: 3 }

const toTarget = (value: number | string): ReportTarget =>
  mapEnumValue(value, TARGET_NAMES) ?? String(value).toLowerCase()
const toStatus = (value: number | string): ReportStatus => {
  const status = mapEnumValue(value, REPORT_STATUSES, REPORT_STATUS_ALIASES)
  if (!status) throw new Error(`Unsupported report status: ${String(value)}`)
  return status
}
const toAction = (value: number | string): string =>
  mapEnumValue(value, MODERATION_ACTIONS) ?? String(value).toLowerCase()
const fromStatus = (value: ReportFilters['status']) => {
  if (value === 'pending') return 'Reported'
  if (value === 'investigating') return 'Investigation'
  if (value === 'actionTaken') return 'ActionTaken'
  if (value === 'resolved' || value === 'dismissed') return 'Resolved'
  return undefined
}

const map = (report: BackendReport): AdminReport => {
  const targetType = toTarget(report.targetType)
  const targetTitle = targetType ? targetType[0].toUpperCase() + targetType.slice(1) : ''
  const availableActions = Array.isArray(report.availableActions) ? report.availableActions.map(toAction) : []
  return {
    id: report.id,
    targetType,
    targetTitle,
    targetRef: report.targetId,
    region: '',
    reason: [report.reason, report.comment].filter(Boolean).join(': '),
    reportedAt: report.createdAt ?? '',
    status: toStatus(report.status),
    availableActions,
  }
}

const real = {
  list: async (filters: ReportFilters): Promise<PagedResult<AdminReport>> => {
    const { data } = await api.get<BackendPagedResult<BackendReport>>('/admin/reports', {
      params: {
        status: fromStatus(filters.status),
        targetType: filters.targetType || undefined,
        reason: filters.search.trim() || undefined,
        page: filters.page,
        pageSize: filters.pageSize,
      },
    })
    return normalizePagedResult<BackendReport, AdminReport>(data, '/admin/reports', map)
  },
  summary: (): Promise<ReportSummary> => Promise.reject(new Error('Report summary metrics are not available from the reports API.')),
  act: async (ids: string | string[], action: ReportAction) => {
    const selectedIds = typeof ids === 'string' ? [ids] : ids
    if (selectedIds.length !== 1) throw new Error('The reports API accepts one report at a time.')
    const id = selectedIds[0]
    if (action === 'investigate') await api.post(`/admin/reports/${id}/investigate`)
    else if (action === 'dismiss') await api.post(`/admin/reports/${id}/dismiss`)
    else if (action === 'recordOutcome' || action === 'outcome') await api.post(`/admin/reports/${id}/outcome`)
    else if (action === 'resolve') throw new Error('Bulk resolve is only available in sample-data mode.')
    else await api.post(`/admin/reports/${id}/resolve`, { action: ACTION_VALUES[action] })
  },
}
const seed: AdminReport[] = [
  { id: 'RPT-1', targetType: 'review', targetTitle: 'Review report', targetRef: 'REV-88029', region: '', violation: 'inaccurateLogistics', reason: 'Reported review needs investigation', reportedAt: '2026-10-24T12:22:00Z', status: 'pending' },
]
let mockReports = seed
const mock = {
  list: (f: ReportFilters) => {
    const q = f.search.trim().toLowerCase()
    const rows = mockReports.filter(
      (r) => (!f.violation || r.violation === f.violation) && (!f.targetType || r.targetType === f.targetType) && (!f.status || r.status === f.status) && (!q || [r.targetTitle, r.targetRef, r.reason, r.region].some((v) => v.toLowerCase().includes(q))),
    )
    return delay(paginate(rows, f.page, f.pageSize))
  },
  summary: () =>
    delay<ReportSummary>({
      pending: mockReports.filter((r) => r.status === 'pending').length,
      pendingToday: 12,
      actionTaken: mockReports.filter((r) => r.status === 'actionTaken').length,
      logisticsDisputes: mockReports.filter((r) => r.violation === 'inaccurateLogistics').length,
      resolved: mockReports.filter((r) => r.status === 'resolved').length,
      slaPercent: 96.4,
    }),
  act: (ids: string | string[], action: ReportAction) => {
    const selectedIds = typeof ids === 'string' ? [ids] : ids
    const next: Record<ReportAction, MockReportStatus> = { investigate: 'investigating', dismiss: 'dismissed', hide: 'actionTaken', delete: 'actionTaken', warn: 'actionTaken', suspend: 'actionTaken', recordOutcome: 'resolved', outcome: 'resolved', resolve: 'resolved' }
    mockReports = mockReports.map((r) => (selectedIds.includes(r.id) ? { ...r, status: next[action] } : r))
    return delay(undefined)
  },
}
export const reportsApi = USE_MOCKS ? mock : real
