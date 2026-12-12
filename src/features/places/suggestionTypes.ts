export const REGIONS = ['upperEgypt', 'cairoGiza', 'aswanNubia', 'alexandriaNorth', 'redSeaSinai', 'westernOases'] as const
export type Region = (typeof REGIONS)[number]

/**
 * Backend SuggestionStatus enum values: Pending (0), Approved (1), Rejected (2).
 * 'revision' is retained for legacy mock data compatibility.
 */
export type SuggestionStatus = 'pending' | 'approved' | 'rejected' | 'revision'

export interface SuggestionPhotoDto {
  id: string
  url: string
}

/** Matches Voyara.Application.Community.DTOs.PlaceSuggestionResponse. */
export interface PlaceSuggestionDto {
  id: string
  userId: string
  name: string
  description: string
  latitude: number
  longitude: number
  reason: string
  status: number | string
  decisionReason: string | null
  destinationId: string | null
  createdAt: string | null
  photos: SuggestionPhotoDto[] | null
}

export interface PlaceSuggestion {
  id: string
  name: string
  region?: Region
  status: SuggestionStatus
  submittedAt: string
  description?: string
  reason?: string
  latitude?: number
  longitude?: number
  decisionReason?: string | null
  destinationId?: string | null
  photos?: SuggestionPhotoDto[]
}

export interface SuggestionInput {
  name: string
  region: Region
  description: string
  latitude: number
  longitude: number
  reason: string
  photo: File
}
