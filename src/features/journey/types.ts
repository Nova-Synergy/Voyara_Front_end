// TODO: match with the backend (Swagger)
export type StopKind = 'monument' | 'dining' | 'heritage' | 'museum' | 'activity'
export type TransferMode = 'car' | 'walk' | 'boat'

/** Travel from a stop to the next one */
export interface Transfer {
  mode: TransferMode
  minutes: number
  distanceKm: number
  note?: string
}

export interface StopChip {
  icon: string
  label: string
  tone?: 'neutral' | 'success' | 'brand'
}

export interface StopAction {
  icon: string
  label: string
  to: string
}

export interface Stop {
  id: string
  name: string
  /** e.g. "Luxor · Ancient Temple" */
  location: string
  kind: StopKind
  /** 24-hour time, "09:00" */
  startTime: string
  endTime: string
  description: string
  /** Null when the place has no photo yet */
  imageUrl: string | null
  chips: StopChip[]
  info?: { icon: string; text: string; extra?: string }
  action?: StopAction
  transfer?: Transfer
}

export interface JourneyDay {
  id: string
  /** Short name of the day, e.g. "East Bank" */
  title: string
  /** Material Symbols name */
  icon: string
  /** yyyy-mm-dd */
  date: string
  weather?: string
  budgetEgp: number
  stops: Stop[]
}

export interface Journey {
  id: string
  title: string
  travelers: number
  days: JourneyDay[]
}

export interface StopTimes {
  startTime: string
  endTime: string
}

export interface NewStop extends StopTimes {
  name: string
}
