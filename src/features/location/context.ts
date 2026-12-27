import { createContext, useContext } from 'react'
import type { Coords } from './geo'

export type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable' | 'timeout'

export interface LocationContextValue {
  /** The user's real position, or null while it is unknown. */
  coords: Coords | null
  /** Accuracy of `coords` in metres. */
  accuracy: number | null
  status: LocationStatus
  /** Where maps and searches should be centred: `coords`, or the default location. */
  center: Coords
  isDefault: boolean
  /** Browsers only share a location over HTTPS (or on localhost). */
  insecureContext: boolean
  requestLocation: () => void
}

export const LocationContext = createContext<LocationContextValue | null>(null)

export function useUserLocation() {
  const context = useContext(LocationContext)
  if (!context) throw new Error('useUserLocation must be used inside LocationProvider')
  return context
}
