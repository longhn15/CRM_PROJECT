import axiosClient from '@/common/api/axiosClient'
import type { LoginRequest, LoginResponse } from '@/common/types/auth'
import type { ApiResponse } from '@/common/types/api'

export const authApi = {
  login: (data: LoginRequest) =>
    axiosClient.post<ApiResponse<LoginResponse>>('/auth/login', data),

  refresh: (refreshToken: string) =>
    axiosClient.post<ApiResponse<LoginResponse>>('/auth/refresh', { refreshToken }),

  logout: () => axiosClient.post('/auth/logout'),

  getProfile: () => axiosClient.get('/auth/me'),
}
