// TODO: match with the backend (Swagger)
export type Budget = 'budget' | 'moderate' | 'luxury'

export interface Preferences {
  interests: string[]
  budget: Budget
}

export interface Profile {
  fullName: string
  email: string
  country: string
  language: string
  avatarUrl: string | null
  memberId: string
  preferences: Preferences
}

export interface ProfileUpdate {
  fullName: string
  country: string
  language: string
  photo?: File
}

export interface Visit {
  id: string
  name: string
  location: string
  visitedAt: string
}
