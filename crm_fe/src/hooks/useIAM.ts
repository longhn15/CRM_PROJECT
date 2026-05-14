import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../services/query/queryKeys';
import { permissionApi, roleApi, userPermissionApi, auditApi } from '../services/permissionApi';
import { Role, Permission, PermissionMatrix, UserPermissionsOverview, AssignUserPermissionsRequest, CreateRoleRequest, UpdateRoleRequest, AssignPermissionsRequest, AuditLogResponse } from '../types/iam';

const unwrapSuccessData = <T>(response: { data?: T } | { data?: { data?: T } }): T => {
  const responseData = (response as { data?: { data?: T } }).data;
  return responseData?.data ?? ((response as { data?: T }).data as T);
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
export const useUserPermissions = (userId: string) => {
  return useQuery({
    queryKey: queryKeys.userPermissions(userId),
    queryFn: async () => {
      const response = await userPermissionApi.getUserPermissions(userId);
      return unwrapSuccessData<UserPermissionsOverview>(response);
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
    queryKey: queryKeys.permissionsList(),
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
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionsList() });
    },
  });
};

export const useUpdatePermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await permissionApi.updatePermission(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionDetail(id) });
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
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionsList() });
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
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionDetail(id) });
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
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionsList() });
      queryClient.invalidateQueries({ queryKey: queryKeys.permissionDetail(id) });
    },
  });
};