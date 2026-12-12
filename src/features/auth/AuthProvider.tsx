import { useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { getTokenUserId, isAdminToken } from '@/lib/auth'
import { refreshTokenStorage, tokenStorage } from '@/lib/storage'
import { api } from '@/api/client'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(tokenStorage.get)
  const queryClient = useQueryClient()

  const signIn = (value: string, remember = true, refreshToken?: string) => {
    // Nothing cached before this sign in belongs to the new session (a profile that failed while signed out,
    // or the previous account's data), so start from an empty cache. removeQueries leaves the running
    // sign-in mutation alone, unlike clear().
    queryClient.removeQueries()
    tokenStorage.set(value, remember)
    if (refreshToken) refreshTokenStorage.set(refreshToken, remember)
    else refreshTokenStorage.clear()
    setToken(value)
  }
  const signOut = () => {
    const refreshToken = refreshTokenStorage.get()
    if (refreshToken) void api.post('/auth/logout', { refreshToken }).catch(() => undefined)
    tokenStorage.clear()
    refreshTokenStorage.clear()
    setToken(null)
    // The next person to sign in on this browser must not see this account's profile, favorites or notifications
    queryClient.removeQueries()
  }

  return <AuthContext value={{ isAuthenticated: Boolean(token), isAdmin: isAdminToken(token), userId: getTokenUserId(token), signIn, signOut }}>{children}</AuthContext>
}
