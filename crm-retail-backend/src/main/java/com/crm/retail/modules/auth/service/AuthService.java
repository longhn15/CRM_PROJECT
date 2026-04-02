package com.crm.retail.modules.auth.service;

import com.crm.retail.modules.auth.dto.LoginRequest;
import com.crm.retail.modules.auth.dto.LoginResponse;
import com.crm.retail.modules.auth.dto.RefreshTokenRequest;
import com.crm.retail.modules.user.dto.response.UserResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse refreshToken(RefreshTokenRequest request);
    void logout(Long userId);
    UserResponse getProfile(Long userId);
}
