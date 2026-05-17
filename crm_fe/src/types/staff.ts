export interface Staff {
  id: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  phone: string;
  status: string; // ACTIVE | INACTIVE | TERMINATED | SUSPENDED
  dob?: string; // yyyy-MM-dd
  address?: string;
  position?: string;
  departmentId: string;
  departmentName: string;
  joiningDate?: string; // yyyy-MM-dd
  createdAt: string;
}

export interface UpdateStaffRequest {
  fullName: string;
  phone?: string;
  dob?: string; // yyyy-MM-dd
  address?: string;
  position?: string;
  departmentId: string;
  status: string;
  joiningDate?: string; // yyyy-MM-dd
}

export interface StaffListResponse {
  content: Staff[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
