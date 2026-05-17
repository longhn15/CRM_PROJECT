import { StaffListResponse, UpdateStaffRequest, Staff } from '../types/staff';
import axiosInstance from './axiosInstance';

const API_URL = '/staffs';

export const staffApi = {
  searchStaffs: (params: { 
    keyword?: string; 
    phone?: string;
    status?: string; 
    departmentId?: string; 
    page?: number; 
    size?: number; 
    includeDeleted?: boolean 
  }) => {
    return axiosInstance.get<any>(`${API_URL}/search`, { params }).then(res => res.data.data as StaffListResponse);
  },

  updateStaff: (staffId: string, data: UpdateStaffRequest) => {
    return axiosInstance.put<any>(`${API_URL}/${staffId}`, data).then(res => res.data.data as Staff);
  },
};
