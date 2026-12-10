import type { AdminGuideFilters, GuideFilters } from '../types'

/**
 * Query keys for everything guide related. The Journey page reads requests, the profile page creates them
 * and the chat reads them, so they all invalidate through these same keys.
 */
export const guideKeys = {
  all: ['guides'] as const,
  list: (filters: GuideFilters) => ['guides', 'list', filters] as const,
  detail: (id: string) => ['guides', 'detail', id] as const,
  requestFor: (guideId: string) => ['guides', 'request', guideId] as const,
  myRequests: ['guides', 'my-requests'] as const,
  messages: (guideId: string) => ['guides', 'messages', guideId] as const,
  adminList: (filters: AdminGuideFilters) => ['guides', 'admin', filters] as const,
  admin: ['guides', 'admin'] as const,
}
