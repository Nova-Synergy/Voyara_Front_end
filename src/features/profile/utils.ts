/** First letters of the first two words, e.g. "Elena Rostova" -> "ER". */
export function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}
