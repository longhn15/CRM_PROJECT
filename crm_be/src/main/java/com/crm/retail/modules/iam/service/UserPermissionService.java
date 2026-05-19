package com.crm.retail.modules.iam.service;

import java.util.List;

import com.crm.retail.modules.iam.dto.request.AssignUserPermissionsRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;

public interface UserPermissionService {
    void assignPermissions(String userId, AssignUserPermissionsRequest request);
    List<PermissionResponse> getUserPermissions(String userId);
    com.crm.retail.modules.iam.dto.response.UserPermissionsResponse getUserPermissionOverview(String userId);
    com.crm.retail.modules.iam.dto.response.UserPermissionsResponse getUserPermissionOverview(String userId, String keyword, String moduleFilter);
}
