// TODO: match with the backend (Swagger)
export const REGIONS = ['upperEgypt', 'cairoGiza', 'aswanNubia', 'alexandriaNorth', 'redSeaSinai', 'westernOases'] as const
export type Region = (typeof REGIONS)[number]

export type SuggestionStatus = 'pending' | 'approved' | 'revision'

export interface PlaceSuggestion {
  id: string
  name: string
  region: Region
  status: SuggestionStatus
  submittedAt: string
}

export interface SuggestionInput {
  name: string
  region: Region
  description: string
  reason: string
  photo: File
}
