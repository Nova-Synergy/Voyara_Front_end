import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/context'
import { paths } from './paths'

export function AdminRoute() {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={paths.signIn} replace state={{ from: { pathname: location.pathname, search: location.search, hash: location.hash } }} />
  }
  if (!isAdmin) return <Navigate to={paths.home} replace />
  return <Outlet />
}
