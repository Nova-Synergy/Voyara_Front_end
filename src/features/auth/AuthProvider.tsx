import { useState, type ReactNode } from 'react'
import { isAdminToken } from '@/lib/auth'
import { tokenStorage } from '@/lib/storage'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(tokenStorage.get)

  const signIn = (value: string, remember = true) => {
    tokenStorage.set(value, remember)
    setToken(value)
  }
  const signOut = () => {
    tokenStorage.clear()
    setToken(null)
  }

  return <AuthContext value={{ isAuthenticated: Boolean(token), isAdmin: isAdminToken(token), signIn, signOut }}>{children}</AuthContext>
}
