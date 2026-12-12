import { api } from '@/api/client'
import { type BackendPagedResult, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type ReportTarget = string
export type ReportViolation = 'inaccurateLogistics' | 'guidelineBreach' | 'spam' | 'offensive'
export type ReportStatus = 'pending' | 'investigating' | 'actionTaken' | 'resolved'
export type ReportAction = 'investigate' | 'dismiss' | 'hide' | 'delete' | 'warn' | 'suspend' | 'outcome'
export interface AdminReport {
  id: string; targetType: ReportTarget; targetTitle: string; targetRef: string; region: string
  violation?: ReportViolation; reason: string; reportedAt: string; status: ReportStatus
  availableActions?: string[]
}
export interface ReportFilters { search: string; violation: ReportViolation | ''; status: ReportStatus | ''; page: number; pageSize: number }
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

const TARGET_TYPES = ['review', 'user', 'guide', 'destination', 'content'] as const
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

const toTarget = (v: number | string): ReportTarget =>
  mapEnumValue(v, TARGET_TYPES) ?? String(v).toLowerCase()
const toStatus = (v: number | string): ReportStatus =>
  mapEnumValue(v, REPORT_STATUSES, REPORT_STATUS_ALIASES) ?? 'pending'
const toAction = (v: number | string): string =>
  mapEnumValue(v, MODERATION_ACTIONS) ?? String(v).toLowerCase()
const fromStatus = (v: ReportStatus | '') => v === 'pending' ? 'Reported' : v === 'investigating' ? 'Investigation' : v === 'actionTaken' ? 'ActionTaken' : v === 'resolved' ? 'Resolved' : undefined

const map = (r: BackendReport): AdminReport => {
  const targetType = toTarget(r.targetType)
  const targetTitle = targetType ? targetType[0].toUpperCase() + targetType.slice(1) : ''
  const availableActions = Array.isArray(r.availableActions) ? r.availableActions.map(toAction) : []
  return {
    id: r.id,
    targetType,
    targetTitle,
    targetRef: r.targetId,
    region: '',
    reason: [r.reason, r.comment].filter(Boolean).join(': '),
    reportedAt: r.createdAt ?? '',
    status: toStatus(r.status),
    availableActions,
  }
}

const real = {
  list: async (f: ReportFilters): Promise<PagedResult<AdminReport>> => {
    const { data } = await api.get<BackendPagedResult<BackendReport>>('/admin/reports', {
      params: { status: fromStatus(f.status), reason: f.search || undefined, page: f.page, pageSize: f.pageSize },
    })
    return normalizePagedResult<BackendReport, AdminReport>(data, '/admin/reports', map)
  },
  act: async (id: string, action: ReportAction) => {
    if (action === 'investigate') await api.post(`/admin/reports/${id}/investigate`)
    else if (action === 'dismiss') await api.post(`/admin/reports/${id}/dismiss`)
    else if (action === 'outcome') await api.post(`/admin/reports/${id}/outcome`)
    else await api.post(`/admin/reports/${id}/resolve`, { action: action[0].toUpperCase() + action.slice(1) })
  },
}
const seed: AdminReport[] = [
  { id: 'RPT-1', targetType: 'review', targetTitle: 'Review report', targetRef: 'REV-88029', region: '', violation: 'inaccurateLogistics', reason: 'Reported review needs investigation', reportedAt: '2026-10-24T12:22:00Z', status: 'pending' },
]
let mockReports = seed
const mock = {
  list: (f: ReportFilters) => delay(paginate(mockReports.filter((r) => (!f.status || r.status === f.status) && (!f.violation || r.violation === f.violation) && (!f.search || `${r.reason} ${r.targetRef}`.toLowerCase().includes(f.search.toLowerCase()))), f.page, f.pageSize)),
  act: (id: string, action: ReportAction) => { mockReports = mockReports.map((r) => r.id !== id ? r : { ...r, status: action === 'investigate' ? 'investigating' : action === 'dismiss' || action === 'outcome' ? 'resolved' : 'actionTaken' }); return delay(undefined) },
}
export const reportsApi = USE_MOCKS ? mock : real
