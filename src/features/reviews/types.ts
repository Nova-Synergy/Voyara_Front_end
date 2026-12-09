// TODO: match with the backend (Swagger)
export type ReviewStatus = 'approved' | 'pending' | 'rejected'

export interface Review {
  id: string
  destinationId: string
  destinationName: string
  rating: number
  visitDate: string
  text: string
  status: ReviewStatus
  /** Photo attached to the review, if any */
  photoUrl?: string
}

export interface ReviewInput {
  id?: string
  destinationId: string
  rating: number
  visitDate: string
  text: string
  photo?: File
}

export interface ReviewTarget {
  id: string
  name: string
  city: string
  imageUrl: string | null
}
