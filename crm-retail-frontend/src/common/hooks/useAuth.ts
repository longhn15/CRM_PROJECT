import { useAuthStore } from '@/app/store/auth.store'

/**
 * Custom hook to access the authenticated user's info and check permissions.
 */
export const useAuth = () => {
  const { user, isAuthenticated, logout } = useAuthStore()
  return { user, isAuthenticated, logout }
}
