import { api } from '@/api/client'
import { MOCK_ADMIN_TOKEN } from '@/lib/auth'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { MOCK_ADMIN_ACCOUNT } from '../mockAdmin'
import type { LoginRequest, LoginResponse } from '../types'

export async function login(request: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCKS) {
    if (request.email === MOCK_ADMIN_ACCOUNT.username && request.password === MOCK_ADMIN_ACCOUNT.password) {
      return mockResponse({ token: MOCK_ADMIN_TOKEN })
    }
    // Sample behaviour: the password "wrong" shows the error state
    if (request.password === 'wrong') {
      await mockResponse(null)
      throw new Error('invalid credentials')
    }
    return mockResponse({ token: 'mock-token' })
  }
  const { data } = await api.post<{ accessToken: string; refreshToken: string }>('/auth/login', request)
  return { token: data.accessToken, refreshToken: data.refreshToken }
}
