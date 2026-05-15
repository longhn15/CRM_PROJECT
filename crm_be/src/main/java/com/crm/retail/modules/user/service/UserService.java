package com.crm.retail.modules.user.service;

import org.springframework.data.domain.Page;

import com.crm.retail.modules.user.dto.request.AdminCreateUserRequest;
import com.crm.retail.modules.user.dto.request.UpdateUserRequest;
import com.crm.retail.modules.user.dto.request.UserSearchRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.dto.response.UserStatisticsResponse;

public interface UserService {
    void approveUser(String userId);
    
    // Admin management methods
    UserResponse createStaffAccount(AdminCreateUserRequest request);
    UserResponse updateUser(String id, UpdateUserRequest request);
    void resendSetupEmail(String userId);
    
    Page<UserResponse> searchUsers(UserSearchRequest request);
    Page<UserResponse> searchUsers(int page, int size, String keyword, String status);
    UserStatisticsResponse getStatistics();
    UserResponse getUserById(String userId);

    void deleteUser(String id);
    UserResponse restoreUser(String id);
}
