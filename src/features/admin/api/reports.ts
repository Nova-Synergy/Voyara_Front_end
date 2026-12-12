import { api } from '@/api/client'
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
interface BackendReport { id: string; targetType: string; targetId: string; reason: string; comment: string | null; status: string; createdAt: string | null; availableActions: string[] }
interface BackendPage<T> { items: T[]; page: number; pageSize: number; totalCount: number }
const toTarget = (v: string): ReportTarget => v.toLowerCase()
const toStatus = (v: string): ReportStatus => ({ reported: 'pending', investigation: 'investigating', actiontaken: 'actionTaken', resolved: 'resolved' })[v.toLowerCase()] as ReportStatus ?? 'pending'
const fromStatus = (v: ReportStatus | '') => v === 'pending' ? 'Reported' : v === 'investigating' ? 'Investigation' : v === 'actionTaken' ? 'ActionTaken' : v === 'resolved' ? 'Resolved' : undefined
const map = (r: BackendReport): AdminReport => ({ id: r.id, targetType: toTarget(r.targetType), targetTitle: r.targetType, targetRef: r.targetId, region: '', reason: [r.reason, r.comment].filter(Boolean).join(': '), reportedAt: r.createdAt ?? '', status: toStatus(r.status), availableActions: r.availableActions })
const real = {
  list: async (f: ReportFilters): Promise<PagedResult<AdminReport>> => {
    const { data } = await api.get<BackendPage<BackendReport>>('/admin/reports', { params: { status: fromStatus(f.status), reason: f.search || undefined, page: f.page, pageSize: f.pageSize } })
    return { items: data.items.map(map), pageNumber: data.page, pageSize: data.pageSize, totalCount: data.totalCount }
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
