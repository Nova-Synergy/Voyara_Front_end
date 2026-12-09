// TODO: match with the backend (Swagger)
export interface FavoritePlace {
  id: string
  name: string
  location: string
  /** Null when the place has no photo yet */
  imageUrl: string | null
  rating: number
  priceFrom: number
  isOpen: boolean
}
