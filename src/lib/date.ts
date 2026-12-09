export function formatRelative(iso: string, language: string, now = Date.now()) {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000)
  const format = new Intl.RelativeTimeFormat(language, { numeric: 'auto' })
  if (Math.abs(minutes) < 60) return format.format(minutes, 'minute')
  if (Math.abs(minutes) < 60 * 24) return format.format(Math.round(minutes / 60), 'hour')
  return format.format(Math.round(minutes / 1440), 'day')
}

export const formatMonth = (iso: string, language: string) =>
  new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric' }).format(new Date(iso))

/** yyyy-mm-dd in the user's local time zone, built by hand so it never depends on browser locale data */
export function toIsoDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
