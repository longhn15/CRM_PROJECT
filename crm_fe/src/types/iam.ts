export interface Role {
  id: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  code: string;
  name: string;
  description?: string;
  moduleName: string;
  resourceName: string;
  actionName: string;
  overrideType?: 'ALLOW' | 'DENY' | 'INHERIT';
  createdAt: string;
  updatedAt: string;
}

export interface PermissionMatrix {
  moduleId: string;
  moduleName: string;
  moduleCode: string;
  moduleDescription?: string;
  resources: {
    resourceId: string;
    resourceName: string;
    resourceCode: string;
    resourceDescription?: string;
    actions: {
      actionId: string;
      actionName: string;
      actionCode: string;
      permissionId: string;
      permissionCode: string;
      permissionName: string;
      description?: string;
    }[];
  }[];
}

export interface UserPermissionsOverview {
  userId: string;
  userName: string;
  inheritedPermissions: {
    permissionId: string;
    permissionCode: string;
    permissionName: string;
    resourceName: string;
    actionName: string;
    sourceRoles: string[];
  }[];
  overriddenPermissions: {
    permissionId: string;
    permissionCode: string;
    permissionName: string;
    resourceName: string;
    actionName: string;
    overrideType: 'ALLOW' | 'DENY';
    reason?: string;
    createdAt: string;
  }[];
  effectivePermissions: string[];
  inheritedCount: number;
  overriddenCount: number;
  effectiveCount: number;
}

export interface Module {
  id: string;
  code: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface Resource {
  id: string;
  moduleId: string;
  moduleCode: string;
  moduleName: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface CreateModuleRequest {
  code: string;
  name: string;
  description?: string;
}

export interface UpdateModuleRequest {
  name: string;
  description?: string;
}

export interface CreateResourceRequest {
  moduleId: string;
  code: string;
  name: string;
}

export interface UpdateResourceRequest {
  moduleId: string;
  name: string;
}

export interface AssignUserPermissionsRequest {
  permissions: {
    permissionId: string;
    overrideType: 'ALLOW' | 'DENY' | 'INHERIT';
  }[];
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  description?: string;
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface AssignPermissionsRequest {
  permissionIds: string[];
}

export interface AuditLogResponse {
  id: string;
  userId: string;
  username: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName?: string;
  oldValue?: string;
  newValue?: string;
  description?: string;
  ipAddress?: string;
  timestamp: string;
}

export interface CountsResponse {
  total: number;
  active: number;
  deleted: number;
}