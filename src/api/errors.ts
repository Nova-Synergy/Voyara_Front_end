import axios from 'axios'

/** Reads a readable message from a .NET error response (ProblemDetails or { message }). */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: string
      detail?: string
      title?: string
      errors?: Record<string, string[]>
    } | undefined
    // ASP.NET model-binding failures put the useful text in `errors`, not `detail`
    const validation = data?.errors ? Object.values(data.errors).flat().join(' ') : undefined
    return data?.message ?? data?.detail ?? (validation || undefined) ?? data?.title ?? fallback
  }
  return fallback
}
