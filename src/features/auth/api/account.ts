import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { LoginResponse, RegisteredUserResponse, RegisterRequest, ResetPasswordRequest } from '../types'

export async function register(request: RegisterRequest): Promise<LoginResponse | RegisteredUserResponse> {
  if (USE_MOCKS) return mockResponse({ token: 'mock-token' })
  const { data } = await api.post<RegisteredUserResponse>('/auth/register', request)
  return data
}

export async function requestPasswordReset(_email: string): Promise<void> {
  if (USE_MOCKS) return mockResponse(undefined)
  throw new Error('Password reset is not available in the supplied Swagger API.')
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
  throw new Error('Password reset is not available in the supplied Swagger API.')
}
