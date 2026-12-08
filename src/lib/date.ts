export function formatRelative(iso: string, language: string, now = Date.now()) {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000)
  const format = new Intl.RelativeTimeFormat(language, { numeric: 'auto' })
  if (Math.abs(minutes) < 60) return format.format(minutes, 'minute')
  if (Math.abs(minutes) < 60 * 24) return format.format(Math.round(minutes / 60), 'hour')
  return format.format(Math.round(minutes / 1440), 'day')
}

export const formatMonth = (iso: string, language: string) =>
  new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric' }).format(new Date(iso))
