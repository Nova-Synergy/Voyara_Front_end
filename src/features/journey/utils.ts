/** "08:30" -> "8:30 AM" (or the Arabic form), in the page language */
export function formatClock(time: string, language: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(date)
}
