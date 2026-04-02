import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '@/common/types/auth'
import { tokenStorage } from '@/common/utils/token'

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken, refreshToken) => {
        tokenStorage.setAccessToken(accessToken)
        tokenStorage.setRefreshToken(refreshToken)
        set({ user, accessToken, refreshToken, isAuthenticated: true })
      },

      setTokens: (accessToken, refreshToken) => {
        tokenStorage.setAccessToken(accessToken)
        tokenStorage.setRefreshToken(refreshToken)
        set({ accessToken, refreshToken })
      },

      logout: () => {
        tokenStorage.clearAll()
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
      },
    }),
    {
      name: 'crm-auth',
      // Only persist the user profile, not tokens (tokens are in localStorage via tokenStorage)
      partialize: state => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)
