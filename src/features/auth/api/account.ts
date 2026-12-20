import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { LoginResponse, RegisteredUserResponse, RegisterRequest, ResetPasswordRequest } from '../types'

export async function register(request: RegisterRequest): Promise<LoginResponse | RegisteredUserResponse> {
  if (USE_MOCKS) return mockResponse({ token: 'mock-token' })
  const { data } = await api.post<RegisteredUserResponse>('/auth/register', request)
  return data
}

/** POST /auth/forgot-password. The API answers the same for known and unknown addresses (no account disclosure). */
export async function requestPasswordReset(email: string): Promise<void> {
  if (USE_MOCKS) return mockResponse(undefined)
  await api.post('/auth/forgot-password', { email: email.trim() })
}

export async function changePassword(request: { currentPassword: string; newPassword: string; confirmNewPassword: string }): Promise<void> {
  if (USE_MOCKS) return mockResponse(undefined)
  await api.put('/users/me/password', request)
}

/** Token used by the mock flow only, so the demo never submits an empty token */
export const DEMO_RESET_TOKEN = 'demo-reset-token'

export async function resetPassword(request: ResetPasswordRequest): Promise<void> {
  if (!request.token) throw new Error('Missing reset token')
  if (USE_MOCKS) return mockResponse(undefined)
  // POST /auth/reset-password with the token from the e-mailed link; the API rejects invalid, expired or used tokens with 400
  await api.post('/auth/reset-password', { token: request.token, newPassword: request.newPassword })
}
