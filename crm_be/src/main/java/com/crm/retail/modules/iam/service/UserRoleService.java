package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.AssignRolesRequest;
import com.crm.retail.modules.iam.dto.response.RoleResponse;

import java.util.List;

public interface UserRoleService {
    void assignRoles(String userId, AssignRolesRequest request);
    List<RoleResponse> getUserRoles(String userId);
}
