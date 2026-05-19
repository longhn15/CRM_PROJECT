import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { permissionApi, roleApi, userPermissionApi, auditApi, moduleApi, resourceApi, actionApi } from '../services/permissionApi';
import { Role, Permission, PermissionMatrix, UserPermissionsOverview, AssignUserPermissionsRequest, CreateRoleRequest, UpdateRoleRequest, AssignPermissionsRequest, AuditLogResponse, CountsResponse } from '../types/iam';

const unwrapSuccessData = <T>(response: any): T => {
  if (!response) return null as any;
  // If the data is nested inside data.data
  if (response.data && response.data.data) {
    return response.data.data;
  }
  // If the data is directly in response.data (standard ApiResponse)
  if (response.data !== undefined) {
    return response.data;
  }
  // Fallback to response itself
  return response;
};

// Role hooks
export const useRoles = () => {
  return useQuery({
    queryKey: queryKeys.rolesList(),
    queryFn: async () => {
      const response = await roleApi.getAllRoles();
      return unwrapSuccessData<Role[]>(response);
    },
  });
};

// Backwards-compatible alias expected by some pages
export const useRolesList = () => useRoles();

export const useRole = (id: string) => {
  return useQuery({
    queryKey: queryKeys.roleDetail(id),
    queryFn: async () => {
      const response = await roleApi.getRoleById(id);
      return unwrapSuccessData<Role>(response);
    },
    enabled: !!id,
  });
};

export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRoleRequest) => {
      const response = await roleApi.createRole(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateRoleRequest }) => {
      const response = await roleApi.updateRole(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await roleApi.deleteRole(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
    },
  });
};

export const useRolePermissions = (roleId: string) => {
  return useQuery({
    queryKey: queryKeys.rolePermissions(roleId),
    queryFn: async () => {
      const response = await roleApi.getRolePermissions(roleId);
      return unwrapSuccessData<Permission[]>(response);
    },
    enabled: !!roleId,
  });
};

export const useAssignPermissionsToRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roleId, data }: { roleId: string; data: AssignPermissionsRequest }) => {
      const response = await roleApi.assignPermissionsToRole(roleId, data);
      return response.data;
    },
    onSuccess: (_, { roleId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rolePermissions(roleId) });
    },
  });
};

// Permission hooks
export const usePermissions = () => {
  return useQuery({
    queryKey: queryKeys.permissionsList(),
    queryFn: async () => {
      const response = await permissionApi.getAllPermissions();
      return response;
    },
  });
};

export const usePermissionMatrix = () => {
  return useQuery({
    queryKey: queryKeys.permissionMatrix(),
    queryFn: async () => {
      const response = await permissionApi.getPermissionMatrix();
      return unwrapSuccessData<PermissionMatrix[]>(response);
    },
  });
};

export const useEffectivePermissions = (userId: string) => {
  return useQuery({
    queryKey: queryKeys.userPermissions(userId),
    queryFn: async () => {
      const response = await permissionApi.getEffectivePermissions(userId);
      return unwrapSuccessData<string[]>(response);
    },
    enabled: !!userId,
  });
};

// User Permission hooks
export const useUserPermissions = (userId: string, params?: { keyword?: string; moduleFilter?: string }) => {
  return useQuery({
    queryKey: queryKeys.userPermissions(userId, params),
    queryFn: async () => {
      try {
        console.log('[useUserPermissions] Fetching permissions for userId:', userId, 'with params:', params);
        const response = await userPermissionApi.getUserPermissions(userId, params);
        const data = unwrapSuccessData<UserPermissionsOverview>(response);
        console.log('[useUserPermissions] Success:', data);
        return data;
      } catch (error: any) {
        console.error('[useUserPermissions] Error fetching user permissions:', {
          userId,
          params,
          status: error?.response?.status,
          statusText: error?.response?.statusText,
          data: error?.response?.data,
          message: error?.message,
        });
        throw error;
      }
    },
    enabled: !!userId,
  });
};

export const useAssignUserPermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: AssignUserPermissionsRequest }) => {
      const response = await userPermissionApi.assignPermissions(userId, data);
      return response.data;
    },
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userPermissions(userId) });
    },
  });
};

// Audit hooks
export const useAuditLogs = (params?: { page?: number; size?: number }) => {
  return useQuery({
    queryKey: queryKeys.auditLogs(params),
    queryFn: async () => {
      const response = await auditApi.getAuditLogs(params);
      return response.data;
    },
  });
};

export const useAuditLogsByUser = (userId: string, params?: { page?: number; size?: number }) => {
  return useQuery({
    queryKey: queryKeys.auditLogsByUser(userId, params),
    queryFn: async () => {
      const response = await auditApi.getAuditLogsByUser(userId, params);
      return response.data;
    },
    enabled: !!userId,
  });
};

export const useAuditLogsByEntityType = (entityType: string, params?: { page?: number; size?: number }) => {
  return useQuery({
    queryKey: queryKeys.auditLogsByEntityType(entityType, params),
    queryFn: async () => {
      const response = await auditApi.getAuditLogsByEntityType(entityType, params);
      return response.data;
    },
    enabled: !!entityType,
  });
};

// Permission Management hooks
export const usePermissionsList = (params?: { page?: number; size?: number; search?: string }) => {
  return useQuery({
    queryKey: queryKeys.permissionsList(params),
    queryFn: async () => {
      const response = await permissionApi.getAllPermissions(params);
      return response;
    },
  });
};

export const usePermissionDetail = (id: string) => {
  return useQuery({
    queryKey: queryKeys.permissionDetail(id),
    queryFn: async () => {
      const response = await permissionApi.getPermissionById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreatePermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await permissionApi.createPermission(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
    },
  });
};

export const useUpdatePermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await permissionApi.updatePermission(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
    },
  });
};

export const useDeletePermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await permissionApi.deletePermission(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
    },
  });
};

export const useLockPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await permissionApi.lockPermission(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
    },
  });
};

export const useUnlockPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await permissionApi.unlockPermission(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissions() });
    },
  });
};

// Module hooks
export const useModulesList = (params?: { page?: number; size?: number; search?: string; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.modulesList(params),
    queryFn: async () => {
      const response = await moduleApi.getAllModules(params);
      return response;
    },
  });
};

export const useModules = () => {
  return useQuery({
    queryKey: queryKeys.modules(),
    queryFn: async () => {
      const response = await moduleApi.getAllModulesList();
      return unwrapSuccessData<any[]>(response);
    },
  });
};

export const useModuleCounts = () => {
  return useQuery({
    queryKey: queryKeys.modulesCounts(),
    queryFn: async () => {
      const response = await moduleApi.getModuleCounts();
      const unwrapped = unwrapSuccessData<CountsResponse>(response);
      console.log('Module Counts:', unwrapped);
      return unwrapped;
    },
  });
};

export const useCreateModule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await moduleApi.createModule(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modules() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesCounts() });
    },
  });
};

export const useUpdateModule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await moduleApi.updateModule(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.moduleDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.modules() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesCounts() });
    },
  });
};

export const useDeleteModule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await moduleApi.deleteModule(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modules() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesCounts() });
    },
  });
};

export const useRestoreModule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await moduleApi.restoreModule(id);
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.moduleDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.modules() });
      queryClient.invalidateQueries({ queryKey: queryKeys.modulesCounts() });
    },
  });
};

// Resource hooks
export const useResourcesList = (params?: { page?: number; size?: number; search?: string; moduleId?: string; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.resourcesList(params),
    queryFn: async () => {
      const response = await resourceApi.getAllResources(params);
      return response;
    },
  });
};

export const useResources = () => {
  return useQuery({
    queryKey: queryKeys.resources(),
    queryFn: async () => {
      const response = await resourceApi.getAllResourcesList();
      return unwrapSuccessData<any[]>(response);
    },
  });
};

export const useResourceCounts = () => {
  return useQuery({
    queryKey: queryKeys.resourcesCounts(),
    queryFn: async () => {
      const response = await resourceApi.getResourceCounts();
      const unwrapped = unwrapSuccessData<CountsResponse>(response);
      console.log('Resource Counts:', unwrapped);
      return unwrapped;
    },
  });
};

export const useCreateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await resourceApi.createResource(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resources() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesCounts() });
    },
  });
};

export const useUpdateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await resourceApi.updateResource(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourceDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.resources() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesCounts() });
    },
  });
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await resourceApi.deleteResource(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resources() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesCounts() });
    },
  });
};

export const useRestoreResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await resourceApi.restoreResource(id);
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourceDetail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.resources() });
      queryClient.invalidateQueries({ queryKey: queryKeys.resourcesCounts() });
    },
  });
};

// Action hooks
export const useActionsList = (params?: { page?: number; size?: number; search?: string; includeDeleted?: boolean }) => {
  return useQuery({
    queryKey: queryKeys.actionsList(params),
    queryFn: async () => {
      const response = await actionApi.getAllActions(params);
      return response;
    },
  });
};

export const useActionCounts = () => {
  return useQuery({
    queryKey: queryKeys.actions(),
    queryFn: async () => {
      const response = await actionApi.getActionCounts();
      return unwrapSuccessData<CountsResponse>(response);
    },
  });
};

export const useActions = () => {
  return useQuery({
    queryKey: queryKeys.actions(),
    queryFn: async () => {
      const response = await actionApi.getAllActionsList();
      return unwrapSuccessData<any[]>(response);
    },
  });
};

export const useCreateAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => actionApi.createAction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.actionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.actions() });
    },
  });
};

export const useUpdateAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => actionApi.updateAction(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.actionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.actions() });
      queryClient.invalidateQueries({ queryKey: queryKeys.actionDetail(id) });
    },
  });
};

export const useDeleteAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => actionApi.deleteAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.actionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.actions() });
    },
  });
};

export const useRestoreAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => actionApi.restoreAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.actionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.actions() });
    },
  });
};