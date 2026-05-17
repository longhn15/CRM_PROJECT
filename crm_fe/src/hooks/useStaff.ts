import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { staffApi } from '../services/staffApi';
import { UpdateStaffRequest } from '../types/staff';
import toast from 'react-hot-toast';

export const useStaffSearch = (params: { 
  keyword?: string; 
  phone?: string;
  status?: string; 
  departmentId?: string; 
  page?: number; 
  size?: number; 
  includeDeleted?: boolean 
}) => {
  return useQuery({
    queryKey: queryKeys.staffsList(params),
    queryFn: () => staffApi.searchStaffs(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { staffId: string; data: UpdateStaffRequest }) =>
      staffApi.updateStaff(payload.staffId, payload.data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.staffs() });
      queryClient.invalidateQueries({ queryKey: queryKeys.staffDetail(variables.staffId) });
      toast.success('Cập nhật thông tin nhân viên thành công');
    },
    onError: (error: any) => {
      if (error?.response?.data?.errors) {
        return; // Handled by component form validation
      }
      const message = error.response?.data?.message || 'Lỗi khi cập nhật thông tin nhân viên';
      toast.error(message);
    },
  });
};
