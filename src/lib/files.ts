const MAX_IMAGE_BYTES = 5 * 1024 * 1024

/** Returns a translation key when the file is not an accepted image. */
export function imageError(file: File): string | undefined {
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'acc.errors.imageType'
  if (file.size > MAX_IMAGE_BYTES) return 'acc.errors.imageSize'
  return undefined
}
