package com.crm.retail.modules.user.service;

import com.crm.retail.modules.user.dto.request.AdminCreateUserRequest;
import com.crm.retail.modules.user.dto.request.UpdateUserRequest;
import com.crm.retail.modules.user.dto.request.UserSearchRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;
import org.springframework.data.domain.Page;

public interface UserService {
    void approveUser(String userId);
    
    // Admin management methods
    UserResponse createStaffAccount(AdminCreateUserRequest request);
    UserResponse updateUser(String id, UpdateUserRequest request);
    void resendSetupEmail(String userId);
    
    Page<UserResponse> searchUsers(UserSearchRequest request);

    void deleteUser(String id);
    UserResponse restoreUser(String id);
}
