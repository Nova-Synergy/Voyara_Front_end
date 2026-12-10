import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore } from '../data/sample'
import type { AdminGuide, AdminGuideFilters, AdminGuideListResult, UpdateGuideStatus } from '../types'
import { GUIDES_PAGE_SIZE, toParams } from './params'

export async function getAdminGuides(filters: AdminGuideFilters): Promise<AdminGuideListResult> {
  if (USE_MOCKS) {
    const query = filters.q.trim().toLowerCase()
    const matches = guideStore
      .filter((guide) => filters.status === 'all' || guide.status === filters.status)
      .filter((guide) => filters.city === 'all' || guide.city === filters.city)
      .filter((guide) => filters.language === 'all' || guide.languages.some((language) => language.code === filters.language))
      .filter((guide) => !query || [guide.name, guide.licenseNo, guide.area].some((value) => value.toLowerCase().includes(query)))
    const start = (filters.page - 1) * GUIDES_PAGE_SIZE
    const count = (status: AdminGuide['status']) => guideStore.filter((guide) => guide.status === status).length
    return mockResponse({
      items: matches.slice(start, start + GUIDES_PAGE_SIZE),
      pageNumber: filters.page,
      pageSize: GUIDES_PAGE_SIZE,
      totalCount: matches.length,
      stats: { total: guideStore.length, approved: count('approved'), pending: count('pending'), suspended: count('suspended') },
    })
  }
  return (await api.get<AdminGuideListResult>('/admin/tour-guides', { params: { ...toParams(filters), pageSize: GUIDES_PAGE_SIZE } })).data
}

/** Approve, reject, suspend or reinstate a guide */
export async function updateGuideStatus({ id, status, reason }: UpdateGuideStatus): Promise<void> {
  if (USE_MOCKS) {
    const guide = guideStore.find((item) => item.id === id)
    if (guide) {
      guide.status = status
      guide.statusReason = status === 'approved' ? null : (reason ?? null)
    }
    return mockResponse(undefined, 500)
  }
  await api.patch(`/admin/tour-guides/${id}/status`, { status, reason })
}
