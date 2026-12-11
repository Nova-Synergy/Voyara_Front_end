import { createContext, useContext } from 'react'

export interface AuthContextValue {
  isAuthenticated: boolean
  isAdmin: boolean
  signIn: (token: string, remember?: boolean) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
