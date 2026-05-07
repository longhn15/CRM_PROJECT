package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.AssignPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;

import java.util.List;

public interface RolePermissionService {
    void assignPermissions(String roleId, AssignPermissionsRequest request);
    List<PermissionResponse> getRolePermissions(String roleId);
}
