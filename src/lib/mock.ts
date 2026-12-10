/** Pages use sample data until the backend is connected. Set VITE_USE_MOCKS=false in .env to call the real API. */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

import type { PagedResult } from '@/types/common'

export const mockResponse = <T>(data: T, ms = 400): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))

/** One-based pagination matching PagedResult and the admin page filters (page starts at 1). */
export function paginate<T>(rows: T[], page: number, pageSize: number): PagedResult<T> {
  const safePage = Math.max(1, page)
  const safePageSize = Math.max(1, pageSize)
  const totalCount = rows.length
  const start = (safePage - 1) * safePageSize
  const items = start < totalCount ? rows.slice(start, start + safePageSize) : []
  return { items, pageNumber: safePage, pageSize: safePageSize, totalCount }
}
