package com.crm.retail.modules.role.service;

import com.crm.retail.modules.role.dto.PermissionResponse;
import com.crm.retail.modules.role.dto.RoleResponse;

import java.util.List;

public interface RoleService {
    List<RoleResponse> getAllRoles();
    List<PermissionResponse> getAllPermissions();
}
