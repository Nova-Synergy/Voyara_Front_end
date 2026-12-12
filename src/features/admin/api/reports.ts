import { api } from '@/api/client'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type ReportTarget = 'review' | 'guide' | 'comment' | 'transit' | 'user' | 'destination' | 'content'
export type ReportViolation = 'inaccurateLogistics' | 'guidelineBreach' | 'spam' | 'offensive'
export type ReportStatus = 'pending' | 'investigating' | 'actionTaken' | 'resolved' | 'dismissed'
export type ReportAction = 'investigate' | 'dismiss' | 'hide' | 'delete' | 'warn' | 'suspend' | 'recordOutcome' | 'resolve'

/** The reporter is intentionally absent: reporter identity is never sent to the admin UI. */
export interface AdminReport {
  id: string
  targetType: ReportTarget
  targetTitle: string
  targetRef: string
  region: string
  violation: ReportViolation
  reason: string
  reportedAt: string
  status: ReportStatus
  availableActions?: string[]
}

export interface ReportFilters {
  search: string
  violation: ReportViolation | ''
  status: ReportStatus | ''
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

interface ReportResponse {
  id: string
  targetType: string | number
  targetId: string
  reason: string
  comment: string | null
  status: string | number
  availableActions: Array<string | number>
  createdAt: string | null
}

// The API serializes enums as numbers unless a string converter is registered, so accept both forms.
// Order matches Voyara.Domain.Enums (ReportTargetType, ReportStatus, ModerationAction).
const TARGET_NAMES = ['review', 'user', 'guide', 'destination', 'content'] as const
const STATUS_NAMES = ['reported', 'investigation', 'actiontaken', 'resolved'] as const
const ACTION_NAMES = ['Hide', 'Delete', 'Warn', 'Suspend'] as const

const enumName = (value: string | number, names: readonly string[]): string =>
  typeof value === 'number' ? (names[value] ?? '') : String(value).toLowerCase()

/** Numeric ModerationAction values; numbers bind with or without a string enum converter on the server. */
const ACTION_VALUES: Record<string, number> = { hide: 0, delete: 1, warn: 2, suspend: 3 }

const fromResponse = (report: ReportResponse): AdminReport => {
  const targetType = enumName(report.targetType, TARGET_NAMES) as ReportTarget
  const status: ReportStatus = ({ reported: 'pending', investigation: 'investigating', actiontaken: 'actionTaken', resolved: 'resolved' } as Record<string, ReportStatus>)[enumName(report.status, STATUS_NAMES)] ?? 'pending'
  const availableActions = (report.availableActions ?? []).map((action) => (typeof action === 'number' ? (ACTION_NAMES[action] ?? '') : String(action))).filter(Boolean)
  return {
    id: report.id,
    targetType,
    targetTitle: `${targetType} · ${report.targetId}`,
    targetRef: report.targetId,
    region: '',
    violation: 'offensive',
    reason: [report.reason, report.comment].filter(Boolean).join(' — '),
    reportedAt: report.createdAt ?? '',
    status,
    availableActions,
  }
}

/** Matches AdminReportsController. This API works one report at a time. */
const real = {
  list: async (f: ReportFilters) => {
    const statuses: Record<ReportStatus, string> = { pending: 'Reported', investigating: 'Investigation', actionTaken: 'ActionTaken', resolved: 'Resolved', dismissed: 'Resolved' }
    const { data } = await api.get<PagedResult<ReportResponse>>('/admin/reports', { params: {
      status: f.status ? statuses[f.status] : undefined,
      targetType: f.targetType || undefined,
      reason: f.search.trim() || undefined,
      page: f.page,
      pageSize: f.pageSize,
    } })
    return { ...data, items: data.items.map(fromResponse) }
  },
  summary: (): Promise<ReportSummary> => Promise.reject(new Error('Report summary metrics are not available from the reports API.')),
  act: async (ids: string[], action: ReportAction) => {
    if (ids.length !== 1) throw new Error('The reports API accepts one report at a time.')
    const id = ids[0]
    if (action === 'investigate') await api.post(`/admin/reports/${id}/investigate`)
    else if (action === 'dismiss') await api.post(`/admin/reports/${id}/dismiss`)
    else if (action === 'recordOutcome') await api.post(`/admin/reports/${id}/outcome`)
    else if (action === 'resolve') await api.post(`/admin/reports/${id}/resolve`, { action: ACTION_VALUES.hide })
    else await api.post(`/admin/reports/${id}/resolve`, { action: ACTION_VALUES[action] })
  },
}

const seed: Array<Omit<AdminReport, 'id'>> = [
  { targetType: 'review', targetTitle: "Review on 'Philae Island Temple'", targetRef: 'REV-88029', region: 'Aswan Sector', violation: 'inaccurateLogistics', reason: 'Claims boat crossing fee is 500 EGP per person and ferry is shut down on Fridays.', reportedAt: '2026-10-24T12:22:00Z', status: 'pending' },
  { targetType: 'guide', targetTitle: "Guide Profile 'Tarek M.'", targetRef: 'EG-GU-4109', region: 'Luxor', violation: 'guidelineBreach', reason: 'Operating commercial private valley tours without validated MOTA official permit badge.', reportedAt: '2026-10-24T09:05:00Z', status: 'pending' },
  { targetType: 'comment', targetTitle: "Comment on 'Dahab Blue Hole'", targetRef: 'Post #4401', region: 'Sinai Hub', violation: 'spam', reason: 'Repeated automated links promoting non-licensed off-platform quad rental agency.', reportedAt: '2026-10-23T17:40:00Z', status: 'actionTaken' },
  { targetType: 'review', targetTitle: "Review on 'Khan el-Khalili Bazaar'", targetRef: 'REV-87910', region: 'Cairo Sector', violation: 'offensive', reason: 'Discriminatory language targeting local shop owners and abusive slur phrases.', reportedAt: '2026-10-23T15:15:00Z', status: 'pending' },
  { targetType: 'transit', targetTitle: "Transit Note 'Cairo Metro Line 3'", targetRef: 'TR-102', region: 'Greater Cairo', violation: 'inaccurateLogistics', reason: 'Outdated operating hours listed for Kit Kat station terminal expansion.', reportedAt: '2026-10-23T07:12:00Z', status: 'resolved' },
  { targetType: 'guide', targetTitle: "Guide Profile 'Sarah A.'", targetRef: 'EG-GU-1288', region: 'Alexandria', violation: 'guidelineBreach', reason: 'Dispute over optional museum tipping protocol; determined fully compliant.', reportedAt: '2026-10-22T14:48:00Z', status: 'dismissed' },
  { targetType: 'review', targetTitle: "Review on 'Abu Simbel Temples'", targetRef: 'REV-87702', region: 'Aswan Sector', violation: 'spam', reason: 'Copy-pasted promotional text with external WhatsApp contact for private tours.', reportedAt: '2026-10-22T11:30:00Z', status: 'pending' },
  { targetType: 'transit', targetTitle: "Transit Note 'Felucca Luxor East Bank'", targetRef: 'TR-088', region: 'Luxor', violation: 'inaccurateLogistics', reason: 'Listed hourly tariff is outdated and below the official municipal rate.', reportedAt: '2026-10-21T16:02:00Z', status: 'pending' },
]

let mockReports: AdminReport[] = seed.map((r, i) => ({ ...r, id: `RPT-${5000 - i}` }))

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
  act: (ids: string[], action: ReportAction) => {
    const next: Record<ReportAction, ReportStatus> = { investigate: 'investigating', dismiss: 'dismissed', hide: 'actionTaken', delete: 'actionTaken', warn: 'actionTaken', suspend: 'actionTaken', recordOutcome: 'resolved', resolve: 'resolved' }
    mockReports = mockReports.map((r) => (ids.includes(r.id) ? { ...r, status: next[action] } : r))
    return delay(undefined)
  },
}

export const reportsApi = USE_MOCKS ? mock : real
