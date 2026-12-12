import axios from 'axios'
import i18n from '@/i18n'
import { MOCK_ADMIN_TOKEN } from '@/lib/auth'
import { refreshTokenStorage, tokenStorage } from '@/lib/storage'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '/api/v1' })

let isRefreshing = false
let pendingRequests: Array<(token: string | null) => void> = []

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = i18n.language
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (typeof error.config & { _retry?: boolean }) | undefined
    const refreshToken = refreshTokenStorage.get()
    if (
      axios.isAxiosError(error)
      && error.response?.status === 401
      && tokenStorage.get()
      && refreshToken
      && originalRequest
      && !originalRequest._retry
      && !originalRequest.url?.includes('/auth/')
    ) {
      originalRequest._retry = true
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push((token) => {
            // The refresh failed: reject instead of leaving this request hanging forever
            if (!token) {
              reject(error)
              return
            }
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(api(originalRequest))
          })
        })
      }
      isRefreshing = true
      try {
        const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(
          `${import.meta.env.VITE_API_URL ?? '/api/v1'}/auth/refresh`,
          { refreshToken },
        )
        // Keep the storage the user chose at sign in ("Remember me" off = this tab only)
        const remember = tokenStorage.isRemembered()
        tokenStorage.set(data.accessToken, remember)
        refreshTokenStorage.set(data.refreshToken, remember)
        pendingRequests.forEach((retry) => retry(data.accessToken))
        pendingRequests = []
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return api(originalRequest)
      } catch {
        pendingRequests.forEach((retry) => retry(null))
        pendingRequests = []
        tokenStorage.clear()
        refreshTokenStorage.clear()
        if (window.location.pathname !== '/login') window.location.assign('/login')
      } finally {
        isRefreshing = false
      }
    } else if (
      axios.isAxiosError(error)
      && error.response?.status === 401
      && tokenStorage.get()
      // The sample-data admin has no real token: a 401 from the API must not end that demo session
      && tokenStorage.get() !== MOCK_ADMIN_TOKEN
      // A failed login/register must show its error on the form, not reload the page
      && !originalRequest?.url?.includes('/auth/')
      // A request already retried with a freshly refreshed token means the session is fine and this
      // one endpoint rejects it, so do not sign the user out because of it
      && !originalRequest?._retry
    ) {
      console.warn('[api] 401 without a refresh token on', originalRequest?.url)
      tokenStorage.clear()
      refreshTokenStorage.clear()
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      console.warn('[api] 401 from', originalRequest?.url, error.response.data)
    }
    return Promise.reject(error)
  },
)
