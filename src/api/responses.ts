import type { PagedResult } from '@/types/common'

/**
 * Matches Voyara.Application.DTOs.PagedResult<T> from the .NET backend,
 * which serializes the current page index as `page` rather than `pageNumber`.
 */
export interface BackendPagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages?: number
  hasPreviousPage?: boolean
  hasNextPage?: boolean
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isPagedPayload<T>(
  value: unknown,
): value is { items: T[]; page?: number; pageNumber?: number; pageSize?: number; totalCount?: number } {
  return isRecord(value) && Array.isArray(value.items)
}

/**
 * Extracts a validated array of items from either a direct array response
 * or a paginated `{ items: T[] }` response. Throws on null, undefined, or
 * unexpected payloads so callers surface a proper error state.
 */
export function extractCollection<T>(payload: unknown, endpointName: string): T[] {
  if (Array.isArray(payload)) {
    return payload as T[]
  }
  if (isPagedPayload<T>(payload)) {
    return payload.items
  }
  throw new Error(`Unexpected response structure from ${endpointName}`)
}

/**
 * Validates a paginated backend payload and normalizes `page` -> `pageNumber`
 * to match the frontend `PagedResult<T>` contract.
 */
export function normalizePagedResult<TIn, TOut = TIn>(
  payload: unknown,
  endpointName: string,
  mapItem?: (item: TIn) => TOut,
): PagedResult<TOut> {
  if (!isPagedPayload<TIn>(payload)) {
    throw new Error(`Unexpected paginated response structure from ${endpointName}`)
  }

  const pageNumber = typeof payload.page === 'number'
    ? payload.page
    : typeof payload.pageNumber === 'number'
      ? payload.pageNumber
      : 1
  const pageSize = typeof payload.pageSize === 'number' ? payload.pageSize : payload.items.length
  const totalCount = typeof payload.totalCount === 'number' ? payload.totalCount : payload.items.length
  const items = mapItem ? payload.items.map(mapItem) : (payload.items as unknown as TOut[])

  return { items, pageNumber, pageSize, totalCount }
}

/**
 * Normalizes a backend enum value that may arrive either as an integer index
 * (System.Text.Json default) or as a string enum name.
 */
export function mapEnumValue<T extends string>(
  value: unknown,
  orderedNames: readonly T[],
  aliases?: Record<string, T>,
): T | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < orderedNames.length) {
    return orderedNames[value]
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (aliases && normalized in aliases) {
      return aliases[normalized]
    }
    const matched = orderedNames.find((name) => name.toLowerCase() === normalized)
    if (matched) return matched
  }
  return undefined
}
