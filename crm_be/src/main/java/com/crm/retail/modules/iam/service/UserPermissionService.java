package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;

import java.util.List;

public interface UserPermissionService {
    void assignPermissions(String userId, AssignUserPermissionsRequest request);
    List<PermissionResponse> getUserPermissions(String userId);
    com.crm.retail.modules.iam.dto.response.UserPermissionsResponse getUserPermissionOverview(String userId);
}
