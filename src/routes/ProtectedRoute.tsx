import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/context'
import { paths } from './paths'

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  return isAuthenticated
    ? <Outlet />
    : <Navigate to={paths.signIn} replace state={{ from: { pathname: location.pathname, search: location.search, hash: location.hash } }} />
}
