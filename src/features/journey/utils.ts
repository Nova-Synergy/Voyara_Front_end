/** "08:30" -> "8:30 AM" (or the Arabic form), in the page language */
export function formatClock(time: string, language: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(date)
}

export function formatTime(time: string, language: string) {
  return formatClock(time, language)
}

export function formatNumber(value: number, language: string) {
  return new Intl.NumberFormat(language).format(value)
}

export function formatShortDate(value: string, language: string) {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(date)
}

export function dayStats(day: { stops: unknown[]; distanceKm: number; transitMinutes: number }) {
  const onSiteMinutes = 60 * 8 - day.transitMinutes
  return {
    stops: day.stops.length,
    onSiteHours: Math.max(0, onSiteMinutes / 60),
    distanceKm: day.distanceKm,
  }
}

export const kindIcon = {
  temple: 'temple_hindu',
  museum: 'museum',
  market: 'storefront',
  nature: 'park',
  dining: 'restaurant',
  transport: 'directions_transit',
} as const
