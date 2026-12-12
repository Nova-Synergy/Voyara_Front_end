import { api } from '@/api/client'
import { type BackendPagedResult, mapEnumValue, normalizePagedResult } from '@/api/responses'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { guideStore } from '../data/sample'
import type { AdminGuide, AdminGuideFilters, AdminGuideListResult, UpdateGuideStatus } from '../types'
import { GUIDES_PAGE_SIZE } from './params'

interface GuideApplicationDto {
  id: string
  userId: string
  fullName: string
  cityId: string
  status: number | string
  submittedAt: string | null
}

const GUIDE_STATUSES: readonly AdminGuide['status'][] = ['pending', 'approved', 'rejected', 'suspended']

const guideStatus = (value: number | string): AdminGuide['status'] => {
  const status = mapEnumValue(value, GUIDE_STATUSES)
  if (!status) throw new Error(`Unsupported guide status: ${String(value)}`)
  return status
}

export async function getAdminGuides(filters: AdminGuideFilters): Promise<AdminGuideListResult> {
  if (USE_MOCKS) {
    const query = filters.q.trim().toLowerCase()
    const matches = guideStore
      .filter((guide) => filters.status === 'all' || guide.status === filters.status)
      .filter((guide) => filters.city === 'all' || guide.city === filters.city)
      .filter((guide) => filters.language === 'all' || (guide.languages ?? []).some((language) => language.code === filters.language))
      .filter((guide) => !query || [guide.name, guide.licenseNo, guide.area].some((value) => value?.toLowerCase().includes(query)))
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
  const { data } = await api.get<BackendPagedResult<GuideApplicationDto>>('/admin/guides', {
    params: { status: filters.status === 'all' ? undefined : filters.status, search: filters.q || undefined, page: filters.page, pageSize: GUIDES_PAGE_SIZE },
  })
  return normalizePagedResult<GuideApplicationDto, AdminGuide>(data, '/admin/guides', (item) => ({
    id: item.id,
    userId: item.userId,
    name: item.fullName,
    cityId: item.cityId,
    status: guideStatus(item.status),
    submittedAt: item.submittedAt,
  }))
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
  if (status === 'approved') await api.post(`/admin/guides/${id}/approve`)
  else if (status === 'rejected') await api.post(`/admin/guides/${id}/reject`, { reason: reason ?? '' })
  else if (status === 'suspended') await api.post(`/admin/guides/${id}/suspend`)
  else throw new Error(`Unsupported guide status transition: ${status}`)
}
