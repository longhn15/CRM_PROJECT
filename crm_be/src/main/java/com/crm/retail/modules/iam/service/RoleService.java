package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreateRoleRequest;
import com.crm.retail.modules.iam.dto.request.RoleSearchRequest;
import com.crm.retail.modules.iam.dto.request.UpdateRoleRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface RoleService {
    RoleResponse createRole(CreateRoleRequest request);
    List<RoleResponse> getAllRoles();
    Page<RoleResponse> searchRoles(RoleSearchRequest request);
    RoleResponse getRoleById(String id);
    RoleResponse updateRole(String id, UpdateRoleRequest request);
    void deleteRole(String id);
    RoleResponse restoreRole(String id);
}
