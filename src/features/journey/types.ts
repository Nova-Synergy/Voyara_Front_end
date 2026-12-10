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
}

export interface Journey {
  id: string
  title: string
  days: JourneyDay[]
}
