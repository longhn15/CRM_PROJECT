import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { userApi } from '../services/userApi';
import { CreateUserRequest, DepartmentOption, UpdateUserRequest, UserStatisticsResponse, User } from '../types/user';
import toast from 'react-hot-toast';

// Read queries
export const useUsersList = (page: number = 1, size: number = 7, keyword?: string, status?: string) => {
  return useQuery({
    queryKey: queryKeys.usersList({ page, size, keyword, status }),
    queryFn: () => userApi.getAllUsers(page, size, keyword, status),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUserStatistics = () => {
  return useQuery<UserStatisticsResponse>({
    queryKey: queryKeys.userStatistics(),
    queryFn: () => userApi.getStatistics(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useDepartments = () => {
  return useQuery<DepartmentOption[]>({
    queryKey: queryKeys.userDepartments(),
    queryFn: () => userApi.getDepartments(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useUserDetail = (userId: string | null) => {
  return useQuery({
    queryKey: userId ? queryKeys.userDetail(userId) : queryKeys.userDetail(''),
    queryFn: () => {
      if (!userId) throw new Error('User ID is required');
      return userApi.getUserById(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });
};

// Mutations
export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserRequest) => userApi.createUser(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users() });
      queryClient.invalidateQueries({ queryKey: queryKeys.userStatistics() });
      toast.success('Tạo người dùng thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return;
      }
      const message = error.response?.data?.message || 'Lỗi khi tạo người dùng';
      toast.error(message);
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { userId: string; data: UpdateUserRequest }) =>
      userApi.updateUser(payload.userId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users() });
      queryClient.invalidateQueries({ queryKey: queryKeys.userDetail(variables.userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.userStatistics() });
      toast.success('Cập nhật người dùng thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return;
      }
      const message = error.response?.data?.message || 'Lỗi khi cập nhật người dùng';
      toast.error(message);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => userApi.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users() });
      queryClient.invalidateQueries({ queryKey: queryKeys.userStatistics() });
      toast.success('Xóa người dùng thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi xóa người dùng';
      toast.error(message);
    },
  });
};

export const useRestoreUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => userApi.restoreUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users() });
      queryClient.invalidateQueries({ queryKey: queryKeys.userStatistics() });
      toast.success('Khôi phục người dùng thành công');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi khôi phục người dùng';
      toast.error(message);
    },
  });
};

export const useResendSetupEmail = () => {
  return useMutation({
    mutationFn: (userId: string) => userApi.resendSetupEmail(userId),
    onSuccess: () => {
      toast.success('Email đã được gửi lại');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Lỗi khi gửi email';
      toast.error(message);
    },
  });
};
export const useUserSearch = (params: { keyword?: string; status?: string; roleId?: string; page?: number; size?: number; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.usersList(params),
    queryFn: () => userApi.searchUsers(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
};
