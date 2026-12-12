export interface FavoritePlace {
  id: string
  name: string
  /** Empty when the API does not supply a city or area */
  location: string
  /** Null when the place has no photo yet */
  imageUrl: string | null
  /** Undefined when the place has no reviews yet */
  rating?: number
  /** Undefined when no ticket price is stored for the place */
  priceFrom?: number
  /** Currency code of priceFrom, e.g. EGP */
  currency?: string
  /** Undefined when opening hours are unknown */
  isOpen?: boolean
}
