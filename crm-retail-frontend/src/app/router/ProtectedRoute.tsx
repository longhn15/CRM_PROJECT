import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/app/store/auth.store'
import { ROUTES } from '@/common/constants/routes'

/**
 * Redirects to login if the user is not authenticated.
 */
export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  return <Outlet />
}
