import { toIsoDate } from '@/lib/date'
import type { Journey, JourneyDay } from './types'

/** yyyy-mm-dd to a local Date, without the time-zone shift of new Date('yyyy-mm-dd') */
export function parseIsoDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(iso: string, amount: number) {
  const date = parseIsoDate(iso)
  date.setDate(date.getDate() + amount)
  return toIsoDate(date)
}

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatTime(time: string, language: string) {
  return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, 0, toMinutes(time)))
}

export const formatShortDate = (iso: string, language: string) =>
  new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(parseIsoDate(iso))

export const formatNumber = (value: number, language: string) => new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value)

export function dayStats(day: JourneyDay) {
  const stops = day.stops
  const transfers = stops.slice(0, -1).flatMap((stop) => (stop.transfer ? [stop.transfer] : []))
  return {
    stops: stops.length,
    onSiteHours: stops.reduce((total, stop) => total + Math.max(0, toMinutes(stop.endTime) - toMinutes(stop.startTime)), 0) / 60,
    distanceKm: transfers.reduce((total, transfer) => total + transfer.distanceKm, 0),
    transitMinutes: transfers.reduce((total, transfer) => total + transfer.minutes, 0),
  }
}

export const countStops = (journey: Journey) => journey.days.reduce((total, day) => total + day.stops.length, 0)

/** Day and stop images in the hub share this icon per kind of stop */
export const kindIcon = { monument: 'account_balance', dining: 'restaurant', heritage: 'temple_hindu', museum: 'museum', activity: 'sailing' } as const
