// TODO: match with the backend (Swagger)
export interface JourneyGuide {
  id: string
  name: string
}

export interface JourneyStop {
  id: string
  name: string
  /** e.g. "Luxor · Ancient Temple" */
  location: string
  /** Null when the place has no photo yet */
  imageUrl: string | null
  /** 24-hour start time, "08:30" */
  time: string
  /** Why this time, e.g. "Morning light" */
  note: string
  /** The guide assigned to this stop, if any */
  guide: JourneyGuide | null
  startTime?: string
  endTime?: string
  kind?: StopKind
  chips?: JourneyChip[]
  transfer?: Transfer | null
}

export type Stop = JourneyStop

export type StopKind = 'temple' | 'museum' | 'market' | 'nature' | 'dining' | 'transport'

export interface JourneyChip {
  label: string
}

export interface Transfer {
  mode: 'car' | 'walk' | 'boat'
  minutes: number
  distanceKm: number
  note?: string
}

export interface JourneyDay {
  id: string
  /** e.g. "East Bank" */
  label: string
  /** Material Symbols icon name */
  icon: string
  stops: JourneyStop[]
  distanceKm: number
  transitMinutes: number
  /** 24-hour time of the first pick-up, "08:00" */
  startTime: string
  /** Estimated spending in EGP */
  budget: number
  date: string
  title: string
  weather?: string
}

export interface Journey {
  id: string
  title: string
  days: JourneyDay[]
  travelers: number
}
