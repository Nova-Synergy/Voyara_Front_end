import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { LoginRequest, LoginResponse } from '../types'

export async function login(request: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCKS) {
    // Sample behaviour: the password "wrong" shows the error state
    if (request.password === 'wrong') {
      await mockResponse(null)
      throw new Error('invalid credentials')
    }
    return mockResponse({ token: 'mock-token' })
  }
  const { data } = await api.post<LoginResponse>('/auth/login', request)
  return data
}
