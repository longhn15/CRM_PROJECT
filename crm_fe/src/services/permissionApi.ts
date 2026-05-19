import axiosInstance from './axiosInstance';
import { ApiResponse } from '../types/api';
import { AssignPermissionsRequest, AssignUserPermissionsRequest, AuditLogResponse, CountsResponse, CreateRoleRequest, Permission, PermissionMatrix, Role, UpdateRoleRequest, UserPermissionsOverview } from '../types/iam';

// Role APIs
export const roleApi = {
  // Get all roles
  getAllRoles: async (): Promise<ApiResponse<Role[]>> => {
    const response = await axiosInstance.get('/roles');
    return response.data;
  },

  // Get role by ID
  getRoleById: async (id: string): Promise<ApiResponse<Role>> => {
    const response = await axiosInstance.get(`/roles/${id}`);
    return response.data;
  },

  // Create role
  createRole: async (data: CreateRoleRequest): Promise<ApiResponse<Role>> => {
    const response = await axiosInstance.post('/roles', data);
    return response.data;
  },

  // Update role
  updateRole: async (id: string, data: UpdateRoleRequest): Promise<ApiResponse<Role>> => {
    const response = await axiosInstance.put(`/roles/${id}`, data);
    return response.data;
  },

  // Delete role
  deleteRole: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/roles/${id}`);
    return response.data;
  },

  // Restore role
  restoreRole: async (id: string): Promise<ApiResponse<Role>> => {
    const response = await axiosInstance.post(`/roles/${id}/restore`);
    return response.data;
  },

  // Assign permissions to role
  assignPermissionsToRole: async (roleId: string, data: AssignPermissionsRequest): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.post(`/roles/${roleId}/permissions`, data);
    return response.data;
  },

  // Get role permissions
  getRolePermissions: async (roleId: string): Promise<ApiResponse<Permission[]>> => {
    const response = await axiosInstance.get(`/roles/${roleId}/permissions`);
    return response.data;
  }
};

// Permission APIs
export const permissionApi = {
  // Get all permissions with pagination
  // Note: backend wraps actual payload in `data`, unwrap it here so callers receive the list or paginated object.
  getAllPermissions: async (params?: { page?: number; size?: number; search?: string }): Promise<any> => {
    try {
      console.log('DEBUG - API params:', params);
      const response = await axiosInstance.get('/permissions', { params });
      console.log('DEBUG - API response:', response.data);
      // Unwrap ApiResponse.data if present, otherwise return whatever backend sent
      return response.data?.data ?? response.data;
    } catch (err: any) {
      // Surface a clearer error to caller so UI can react (e.g., show re-login)
      if (err?.response?.status === 401) {
        const e = new Error('UNAUTHORIZED');
        // attach original response for debugging
        // @ts-ignore
        e.response = err.response;
        throw e;
      }
      throw err;
    }
  },

  // Get permission by ID
  getPermissionById: async (id: string): Promise<ApiResponse<Permission>> => {
    const response = await axiosInstance.get(`/permissions/${id}`);
    return response.data;
  },

  // Create permission
  createPermission: async (data: any): Promise<ApiResponse<Permission>> => {
    const response = await axiosInstance.post('/permissions', data);
    return response.data;
  },

  // Update permission
  updatePermission: async (id: string, data: any): Promise<ApiResponse<Permission>> => {
    const response = await axiosInstance.put(`/permissions/${id}`, data);
    return response.data;
  },

  // Delete permission
  deletePermission: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/permissions/${id}`);
    return response.data;
  },

  // Lock permission
  lockPermission: async (id: string): Promise<ApiResponse<Permission>> => {
    const response = await axiosInstance.post(`/permissions/${id}/lock`);
    return response.data;
  },

  // Unlock permission
  unlockPermission: async (id: string): Promise<ApiResponse<Permission>> => {
    const response = await axiosInstance.post(`/permissions/${id}/unlock`);
    return response.data;
  },

  // Get permission matrix
  getPermissionMatrix: async (): Promise<ApiResponse<PermissionMatrix[]>> => {
    const response = await axiosInstance.get('/permissions/matrix');
    return response.data;
  },

  // Get effective permissions for user
  getEffectivePermissions: async (userId: string): Promise<ApiResponse<string[]>> => {
    const response = await axiosInstance.get(`/permissions/users/${userId}/effective`);
    return response.data;
  },

  // Check if user has specific permission
  checkPermission: async (userId: string, permissionCode: string): Promise<ApiResponse<{ userId: string; permissionCode: string; hasPermission: boolean }>> => {
    const response = await axiosInstance.get(`/permissions/check/${userId}`, {
      params: { permissionCode }
    });
    return response.data;
  }
};

// Audit APIs
export const auditApi = {
  // Get audit logs
  getAuditLogs: async (params?: { page?: number; size?: number }): Promise<ApiResponse<AuditLogResponse[]>> => {
    const response = await axiosInstance.get('/audit/logs', { params });
    return response.data;
  },

  // Get audit logs by user
  getAuditLogsByUser: async (userId: string, params?: { page?: number; size?: number }): Promise<ApiResponse<AuditLogResponse[]>> => {
    const response = await axiosInstance.get(`/audit/logs/user/${userId}`, { params });
    return response.data;
  },

  // Get audit logs by entity type
  getAuditLogsByEntityType: async (entityType: string, params?: { page?: number; size?: number }): Promise<ApiResponse<AuditLogResponse[]>> => {
    const response = await axiosInstance.get(`/audit/logs/entity/${entityType}`, { params });
    return response.data;
  },

  // Get audit logs by date range
  getAuditLogsByDateRange: async (startDate: string, endDate: string, params?: { page?: number; size?: number }): Promise<ApiResponse<AuditLogResponse[]>> => {
    const response = await axiosInstance.get('/audit/logs/date-range', {
      params: { startDate, endDate, ...params }
    });
    return response.data;
  }
};

// User Permission APIs
export const userPermissionApi = {
  // Get permissions assigned directly to user with optional filtering
  // When keyword/moduleFilter provided, backend returns all resources/actions matching filter
  // including those with and without user overrides, so UI can show all permissionable items
  getUserPermissions: async (userId: string, params?: { keyword?: string; moduleFilter?: string }): Promise<ApiResponse<UserPermissionsOverview>> => {
    const response = await axiosInstance.get(`/users/${userId}/permissions`, { params });
    return response.data;
  },

  // Assign permissions to user
  assignPermissions: async (userId: string, data: AssignUserPermissionsRequest): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.post(`/users/${userId}/permissions`, data);
    return response.data;
  }
};

// Module APIs
export const moduleApi = {
  // Get all modules with pagination/search
  getAllModules: async (params?: { page?: number; size?: number; search?: string; includeDeleted?: boolean }): Promise<any> => {
    try {
      const searchParams: any = {
        keyword: params?.search,
        page: params?.page || 0,
        size: params?.size || 10,
        includeDeleted: params?.includeDeleted ?? false
      };
      const response = await axiosInstance.get('/modules/search', { params: searchParams });
      console.log("module reponse", response);
      return response.data;
    } catch (err: any) {
      if (err?.response?.status === 401) throw new Error('UNAUTHORIZED');
      throw err;
    }
  },

  // Get all modules (non-paginated)
  getAllModulesList: async (): Promise<ApiResponse<any[]>> => {
    const response = await axiosInstance.get('/modules');
    return response.data;
  },

  // Get module by ID
  getModuleById: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.get(`/modules/${id}`);
    return response.data;
  },

  // Create module
  createModule: async (data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post('/modules', data);
    return response.data;
  },

  // Update module
  updateModule: async (id: string, data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.put(`/modules/${id}`, data);
    return response.data;
  },

  // Delete module
  deleteModule: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/modules/${id}`);
    return response.data;
  },

  // Restore module
  restoreModule: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post(`/modules/${id}/restore`);
    return response.data;
  },

  // Get module counts
  getModuleCounts: async (): Promise<ApiResponse<CountsResponse>> => {
    const response = await axiosInstance.get('/modules/counts');
    return response.data;
  }
};

// Resource APIs
export const resourceApi = {
  // Get all resources with pagination/search
  getAllResources: async (params?: { page?: number; size?: number; search?: string; moduleId?: string; includeDeleted?: boolean }): Promise<any> => {
    try {
      const searchParams: any = {
        keyword: params?.search,
        moduleId: params?.moduleId,
        page: params?.page || 0,
        size: params?.size || 10,
        includeDeleted: params?.includeDeleted ?? false
      };
      const response = await axiosInstance.get('/resources/search', { params: searchParams });
      return response.data;
    } catch (err: any) {
      if (err?.response?.status === 401) throw new Error('UNAUTHORIZED');
      throw err;
    }
  },

  // Get all resources (non-paginated)
  getAllResourcesList: async (): Promise<ApiResponse<any[]>> => {
    const response = await axiosInstance.get('/resources');
    return response.data;
  },

  // Get resource by ID
  getResourceById: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.get(`/resources/${id}`);
    return response.data;
  },

  // Create resource
  createResource: async (data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post('/resources', data);
    return response.data;
  },

  // Update resource
  updateResource: async (id: string, data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.put(`/resources/${id}`, data);
    return response.data;
  },

  // Delete resource
  deleteResource: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/resources/${id}`);
    return response.data;
  },

  // Restore resource
  restoreResource: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post(`/resources/${id}/restore`);
    return response.data;
  },

  // Get resource counts
  getResourceCounts: async (): Promise<ApiResponse<CountsResponse>> => {
    const response = await axiosInstance.get('/resources/counts');
    return response.data;
  }
};

// Action APIs
export const actionApi = {
  // Get all actions with pagination/search
  getAllActions: async (params?: { page?: number; size?: number; search?: string; includeDeleted?: boolean }): Promise<any> => {
    try {
      const searchParams: any = {
        keyword: params?.search,
        page: params?.page || 0,
        size: params?.size || 10,
        includeDeleted: params?.includeDeleted ?? false
      };
      const response = await axiosInstance.get('/actions/search', { params: searchParams });
      return response.data;
    } catch (err: any) {
      if (err?.response?.status === 401) throw new Error('UNAUTHORIZED');
      throw err;
    }
  },

  // Get all actions (non-paginated)
  getAllActionsList: async (): Promise<ApiResponse<any[]>> => {
    const response = await axiosInstance.get('/actions');
    return response.data;
  },

  // Get action by ID
  getActionById: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.get(`/actions/${id}`);
    return response.data;
  },

  // Create action
  createAction: async (data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post('/actions', data);
    return response.data;
  },

  // Update action
  updateAction: async (id: string, data: any): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.put(`/actions/${id}`, data);
    return response.data;
  },

  // Delete action
  deleteAction: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete(`/actions/${id}`);
    return response.data;
  },

  // Restore action
  restoreAction: async (id: string): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.post(`/actions/${id}/restore`);
    return response.data;
  },

  // Get action counts
  getActionCounts: async (): Promise<any> => {
    const response = await axiosInstance.get('/actions/counts');
    return response.data;
  }
};