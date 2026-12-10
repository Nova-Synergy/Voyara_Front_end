import { api } from '@/api/client'
import { USE_MOCKS, mockResponse as delay, paginate } from '@/lib/mock'
import type { PagedResult } from '@/types/common'

export type ReportTarget = 'review' | 'guide' | 'comment' | 'transit'
export type ReportViolation = 'inaccurateLogistics' | 'guidelineBreach' | 'spam' | 'offensive'
export type ReportStatus = 'pending' | 'actionTaken' | 'resolved' | 'dismissed'
export type ReportAction = 'dismiss' | 'hide' | 'warn' | 'suspend' | 'resolve'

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
}

export interface ReportFilters {
  search: string
  violation: ReportViolation | ''
  status: ReportStatus | ''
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

/** Assumed backend contract: adjust here once the .NET endpoints are final. */
const real = {
  list: (f: ReportFilters) => api.get<PagedResult<AdminReport>>('/admin/reports', { params: f }).then((r) => r.data),
  summary: () => api.get<ReportSummary>('/admin/reports/summary').then((r) => r.data),
  act: (ids: string[], action: ReportAction) => api.post('/admin/reports/actions', { ids, action }).then(() => undefined),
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
      (r) => (!f.violation || r.violation === f.violation) && (!f.status || r.status === f.status) && (!q || [r.targetTitle, r.targetRef, r.reason, r.region].some((v) => v.toLowerCase().includes(q))),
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
    const next = { dismiss: 'dismissed', hide: 'actionTaken', warn: 'actionTaken', suspend: 'actionTaken', resolve: 'resolved' } as const
    mockReports = mockReports.map((r) => (ids.includes(r.id) ? { ...r, status: next[action] } : r))
    return delay(undefined)
  },
}

export const reportsApi = USE_MOCKS ? mock : real
