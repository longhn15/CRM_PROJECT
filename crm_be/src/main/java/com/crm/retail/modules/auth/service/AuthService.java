package com.crm.retail.modules.auth.service;

import com.crm.retail.modules.auth.dto.request.LoginRequest;
import com.crm.retail.modules.auth.dto.request.LogoutRequest;
import com.crm.retail.modules.auth.dto.request.RefreshTokenRequest;
import com.crm.retail.modules.auth.dto.request.SignupRequest;
import com.crm.retail.modules.auth.dto.request.ForgotPasswordRequest;
import com.crm.retail.modules.auth.dto.request.VerifyOtpRequest;
import com.crm.retail.modules.auth.dto.request.ResetPasswordRequest;
import com.crm.retail.modules.auth.dto.request.SetupPasswordRequest;
import com.crm.retail.modules.auth.dto.response.AuthMeResponse;
import com.crm.retail.modules.auth.dto.response.LoginResponse;
import com.crm.retail.modules.user.dto.response.UserResponse;

import jakarta.servlet.http.HttpServletRequest;

public interface AuthService {
    UserResponse signup(SignupRequest request);
    LoginResponse login(LoginRequest request, HttpServletRequest servletRequest);
    LoginResponse refreshToken(RefreshTokenRequest request, HttpServletRequest servletRequest);
    void logout(LogoutRequest request, HttpServletRequest httpRequest);
    AuthMeResponse getMe();
    
    String initiateForgotPassword(ForgotPasswordRequest request, String flowId);
    void verifyOtp(String flowId, VerifyOtpRequest request);
    void resetPassword(String flowId, ResetPasswordRequest request);
    
    void setupPassword(String token, SetupPasswordRequest request);
    String generateSetupToken(String userId);
    void deleteSetupToken(String token);
}
