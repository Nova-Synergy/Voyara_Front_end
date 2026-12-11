const MAX_IMAGE_BYTES = 5 * 1024 * 1024

/** Returns a translation key when the file is not an accepted image. */
export function imageError(file: File, maxBytes = MAX_IMAGE_BYTES, sizeError = 'acc.errors.imageSize'): string | undefined {
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'acc.errors.imageType'
  if (file.size > maxBytes) return sizeError
  return undefined
}
