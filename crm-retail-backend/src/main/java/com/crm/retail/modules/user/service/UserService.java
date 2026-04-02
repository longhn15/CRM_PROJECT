package com.crm.retail.modules.user.service;

import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.user.dto.request.CreateUserRequest;
import com.crm.retail.modules.user.dto.request.UpdateUserRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;
import org.springframework.data.domain.Pageable;

public interface UserService {
    PageResponse<UserResponse> getAll(Pageable pageable);
    UserResponse getById(Long id);
    UserResponse create(CreateUserRequest request);
    UserResponse update(Long id, UpdateUserRequest request);
    void changeStatus(Long id, String status);
}
