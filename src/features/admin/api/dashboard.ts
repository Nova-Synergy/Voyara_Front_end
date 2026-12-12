import { api } from '@/api/client'

/** DashboardStatisticsDto from GET /admin/dashboard/statistics (AdminDashboardController). */
export interface DashboardStatistics {
  users: { total: number; active: number; inactive: number; newLast30Days: number; byRole: Record<string, number> }
  destinations: { total: number; byStatus: Record<string, number>; newLast30Days: number; byCategory: Record<string, number>; byCityId: Record<string, number> }
  trips: { total: number; byStatus: Record<string, number>; newLast30Days: number }
  community: { reviewsTotal: number; reviewsByStatus: Record<string, number>; reviewsNewLast30Days: number; suggestionsTotal: number; suggestionsByStatus: Record<string, number> }
  reports: { total: number; byStatus: Record<string, number>; newLast30Days: number }
}

/** Enum names in declaration order (Voyara.Domain.Enums), used when the API sends numeric dictionary keys. */
export const REVIEW_STATUS_NAMES = ['Pending', 'Approved', 'Rejected', 'Reported', 'Hidden'] as const
export const SUGGESTION_STATUS_NAMES = ['Pending', 'Approved', 'Rejected'] as const
export const REPORT_STATUS_NAMES = ['Reported', 'Investigation', 'ActionTaken', 'Resolved'] as const

/** Reads one entry of a status dictionary whether its keys are enum names or enum numbers. */
export function statusCount(map: Record<string, number> | undefined, names: readonly string[], name: string): number {
  if (!map) return 0
  const index = names.indexOf(name)
  for (const [key, value] of Object.entries(map)) {
    if (key.toLowerCase() === name.toLowerCase() || key === String(index)) return value
  }
  return 0
}

export const dashboardApi = {
  get: () => api.get<DashboardStatistics>('/admin/dashboard/statistics').then((r) => r.data),
}
