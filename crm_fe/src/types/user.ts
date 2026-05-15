export interface User {
  id: string;
  username: string;
  email: string;
  status: string; // ACTIVE | LOCKED | DISABLED | PENDING_VERIFICATION | DELETED
  fullName: string;
  employeeCode: string;
  phone: string;
  departmentId: string;
  departmentName: string;
  position: string;
  roleIds: string[];
  roleNames: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  dob?: string;
  address?: string;
  position?: string;
  departmentId: string;
  joiningDate?: string;
  roleIds: string[];
}

export interface DepartmentOption {
  id: string;
  code: string;
  name: string;
}

export interface UpdateUserRequest {
  email: string;
  status: string;
  roleIds: string[];
}

export interface UserListResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface UserStatisticsResponse {
  totalUsers: number;
  activeUsers: number;
}
