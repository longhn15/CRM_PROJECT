package com.crm.retail.modules.iam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.crm.retail.modules.iam.dto.request.CreatePermissionRequest;
import com.crm.retail.modules.iam.dto.request.UpdatePermissionRequest;
import com.crm.retail.modules.iam.dto.response.PermissionMatrixResponse;
import com.crm.retail.modules.iam.dto.response.PermissionResponse;

public interface PermissionService {
    PermissionResponse createPermission(CreatePermissionRequest request);
    PermissionResponse updatePermission(String id, UpdatePermissionRequest request);
    PermissionResponse getPermissionById(String id);
    List<PermissionResponse> getAllPermissions();
    Page<PermissionResponse> getAllPermissions(Pageable pageable, String search);
    List<PermissionResponse> getPermissionsByModule(String moduleId);
    void softDeletePermission(String id);
    PermissionResponse restorePermission(String id);
    
    /**
     * Lấy cấu trúc phân cấp quyền (Module → Resource → Action → Permission)
     */
    List<PermissionMatrixResponse> getPermissionMatrix();
}
