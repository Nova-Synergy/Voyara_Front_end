import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { LocationContext, type LocationStatus } from './context'
import { DEFAULT_LOCATION } from './geo'

const STORAGE_KEY = 'voyara.location'

interface Position {
  latitude: number
  longitude: number
  accuracy: number
}

function readStored(): Position | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Position | null
    return value && [value.latitude, value.longitude, value.accuracy].every(Number.isFinite) ? value : null
  } catch {
    return null
  }
}

function store(position: Position | null) {
  try {
    if (position) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(position))
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked (private browsing). The location still works for this page view.
  }
}

/** The only place in the app that talks to the browser's geolocation API. */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [position, setPosition] = useState(readStored)
  const [status, setStatus] = useState<LocationStatus>(() => (position ? 'granted' : 'idle'))
  const latestRequest = useRef(0)
  const insecureContext = window.isSecureContext === false

  const requestLocation = useCallback(() => {
    if (window.isSecureContext === false || !navigator.geolocation) {
      setStatus('unavailable')
      return
    }

    const request = ++latestRequest.current
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== latestRequest.current) return
        const next = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }
        store(next)
        setPosition(next)
        setStatus('granted')
      },
      (error) => {
        if (request !== latestRequest.current) return
        if (error.code === error.PERMISSION_DENIED) {
          // The user withdrew consent, so forget the previous position too.
          store(null)
          setPosition(null)
          setStatus('denied')
          return
        }
        setStatus(error.code === error.TIMEOUT ? 'timeout' : 'unavailable')
      },
      // maximumAge 0: an explicit click should always return a fresh position.
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  }, [])

  const coords = useMemo(
    () => (position ? { latitude: position.latitude, longitude: position.longitude } : null),
    [position],
  )

  const value = useMemo(
    () => ({
      coords,
      accuracy: position?.accuracy ?? null,
      status,
      center: coords ?? DEFAULT_LOCATION,
      isDefault: !coords,
      insecureContext,
      requestLocation,
    }),
    [coords, position, status, insecureContext, requestLocation],
  )

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}
