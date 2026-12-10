import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { ReportInput, ReportTarget, ReportTargetType } from '../types'

export async function getReportTarget(type: ReportTargetType, id: string): Promise<ReportTarget> {
  if (USE_MOCKS) {
    return mockResponse({
      type,
      id,
      authorName: 'Tarek M.',
      authorRole: 'Local Driver Guide',
      postedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
      text: 'Official water taxi terminal moved completely to Shellal marina gate 4. Boat captains now strictly mandated at 350 EGP per vessel round-trip regardless of group size, zero bargaining allowed.',
      destinationName: 'Philae Island & Sanctuary of Isis',
      helpfulCount: 14,
    })
  }
  return (await api.get<ReportTarget>('/reports/target', { params: { type, id } })).data
}

export async function submitReport(input: ReportInput): Promise<void> {
  if (USE_MOCKS) return mockResponse(undefined, 600)
  await api.post('/reports', input)
}
