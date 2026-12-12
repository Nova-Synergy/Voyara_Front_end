import { createContext, useContext } from 'react'

export interface AuthContextValue {
  isAuthenticated: boolean
  isAdmin: boolean
  /** `sub` of the signed-in account; used only to disable self-destructive admin actions in the UI */
  userId: string | null
  signIn: (token: string, remember?: boolean, refreshToken?: string) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
