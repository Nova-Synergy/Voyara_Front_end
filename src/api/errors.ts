import axios from 'axios'

/** Reads a readable message from a .NET error response (ProblemDetails or { message }). */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; detail?: string; title?: string } | undefined
    return data?.message ?? data?.detail ?? data?.title ?? fallback
  }
  return fallback
}
