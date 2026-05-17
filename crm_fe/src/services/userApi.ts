import { CreateUserRequest, DepartmentOption, UpdateUserRequest, UserStatisticsResponse } from '../types/user';
import axiosInstance from './axiosInstance';

const API_URL = '/users';

export const userApi = {
  getAllUsers: (page: number = 1, size: number = 7, keyword?: string, status?: string) => {
    const params: Record<string, any> = {
      page,
      size,
    };
    if (keyword) params.keyword = keyword;
    if (status) params.status = status;
    return axiosInstance.get<any>(`${API_URL}`, { params }).then(res => res.data.data);
  },

  getStatistics: () => {
    return axiosInstance.get<any>(`${API_URL}/statistics`).then(res => res.data.data as UserStatisticsResponse);
  },

  getDepartments: () => {
    return axiosInstance.get<any>('/departments').then(res => res.data.data as DepartmentOption[]);
  },

  getUserById: (userId: string) => {
    return axiosInstance.get<any>(`${API_URL}/${userId}`).then(res => res.data.data);
  },

  createUser: (data: CreateUserRequest) => {
    return axiosInstance.post<any>(`${API_URL}`, data).then(res => res.data.data);
  },

  updateUser: (userId: string, data: UpdateUserRequest) => {
    return axiosInstance.put<any>(`${API_URL}/${userId}`, data).then(res => res.data.data);
  },

  deleteUser: (userId: string) => {
    return axiosInstance.delete<any>(`${API_URL}/${userId}`).then(res => res.data.data);
  },

  restoreUser: (userId: string) => {
    return axiosInstance.post<any>(`${API_URL}/${userId}/restore`).then(res => res.data.data);
  },

  resendSetupEmail: (userId: string) => {
    return axiosInstance.post<any>(`${API_URL}/${userId}/resend-setup-email`).then(res => res.data.data);
  },
  searchUsers: (params: { keyword?: string; status?: string; roleId?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
    return axiosInstance.get<any>(`${API_URL}/search`, { params }).then(res => res.data.data);
  },
};
