import axiosClient from '@/common/api/axiosClient'
import type { ApiResponse, PageResponse, PageParams } from '@/common/types/api'

export interface UserDto {
  id: number
  username: string
  fullName: string
  email: string
  phone?: string
  role: string
  status: string
  createdAt: string
}

export interface CreateUserDto {
  username: string
  password: string
  fullName: string
  email: string
  phone?: string
  roleId: number
}

export interface UpdateUserDto {
  fullName: string
  email: string
  phone?: string
  roleId: number
}

export const userApi = {
  getList: (params: PageParams & { search?: string; status?: string }) =>
    axiosClient.get<ApiResponse<PageResponse<UserDto>>>('/users', { params }).then(r => r.data.data!),

  getById: (id: number) =>
    axiosClient.get<ApiResponse<UserDto>>(`/users/${id}`).then(r => r.data.data!),

  create: (data: CreateUserDto) =>
    axiosClient.post<ApiResponse<UserDto>>('/users', data).then(r => r.data.data!),

  update: (id: number, data: UpdateUserDto) =>
    axiosClient.put<ApiResponse<UserDto>>(`/users/${id}`, data).then(r => r.data.data!),

  changeStatus: (id: number, status: string) =>
    axiosClient.patch<ApiResponse<UserDto>>(`/users/${id}/status`, { status }).then(r => r.data.data!),
}
