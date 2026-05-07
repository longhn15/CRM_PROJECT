package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;

import java.util.List;

public interface PermissionService {
    PermissionResponse createPermission(CreatePermissionRequest request);
    PermissionResponse updatePermission(String id, UpdatePermissionRequest request);
    PermissionResponse getPermissionById(String id);
    List<PermissionResponse> getAllPermissions();
    List<PermissionResponse> getPermissionsByModule(String moduleId);
    void softDeletePermission(String id);
    PermissionResponse restorePermission(String id);
}
