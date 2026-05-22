package com.crm.retail.modules.auth;

import com.crm.retail.BaseIntegrationTest;
import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.service.EmailService;
import com.crm.retail.common.service.RedisService;
import com.crm.retail.modules.auth.dto.request.LoginRequest;
import com.crm.retail.modules.auth.dto.response.LoginResponse;
import com.crm.retail.modules.auth.service.AuthService;
import com.crm.retail.modules.auth.service.AuthSessionService;
import com.crm.retail.modules.auth.service.RevokedTokenService;
import com.crm.retail.modules.auth.repository.AuthSessionRepository;
import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.security.jwt.JwtProvider;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.UUID;

@Transactional
public class AuthServiceTest extends BaseIntegrationTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthSessionRepository authSessionRepository;

    @MockBean
    private AuthenticationManager authenticationManager;

    @MockBean
    private JwtProvider jwtProvider;

    @MockBean
    private RedisService redisService;

    @MockBean
    private AuthSessionService authSessionService;

    @MockBean
    private RevokedTokenService revokedTokenService;

    @MockBean
    private EmailService emailService;

    @Test
    void login_succeedsForActiveUser() {
        String username = uniqueUsername();
        User user = saveActiveUser(username);
        LoginRequest request = buildLoginRequest(username, "secret");
        HttpServletRequest httpRequest = buildRequest();

        when(redisService.getExpire(anyString(), any())).thenReturn(null);
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        when(jwtProvider.generateRefreshToken()).thenReturn("refresh-token");
        when(jwtProvider.generateAccessToken(eq(username), eq(user.getId()), eq(0), anyString())).thenReturn("access-token");
        when(jwtProvider.getRefreshExpirationMs()).thenReturn(3_600_000L);
        when(jwtProvider.getAccessExpirationMs()).thenReturn(1_800_000L);
        doNothing().when(redisService).delete(anyString());
        doNothing().when(redisService).setEx(anyString(), any(), anyLong(), any());

        LoginResponse response = authService.login(request, httpRequest);

        assertThat(response.getAccessToken()).isEqualTo("access-token");
        assertThat(response.getRefreshToken()).isEqualTo("refresh-token");
        assertThat(response.getTokenType()).isEqualTo("Bearer");
        assertThat(response.getExpiresIn()).isPositive();
        assertThat(authSessionRepository.findAll()).hasSize(1);
    }

    @Test
    void login_rejectsBadCredentials() {
        String username = uniqueUsername();
        saveActiveUser(username);
        LoginRequest request = buildLoginRequest(username, "wrong-password");
        HttpServletRequest httpRequest = buildRequest();

        when(redisService.getExpire(anyString(), any())).thenReturn(null);
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad credentials"));
        when(redisService.increment(anyString())).thenReturn(1L);
        when(redisService.expire(anyString(), eq(10L), eq(java.util.concurrent.TimeUnit.MINUTES))).thenReturn(Boolean.TRUE);

        Throwable thrown = catchThrowable(() -> authService.login(request, httpRequest));

        assertThat(thrown).isInstanceOf(AppException.class);
        assertThat(((AppException) thrown).getErrorCode()).isEqualTo(ErrorCode.INVALID_CREDENTIALS);
    }

    private User saveActiveUser(String username) {
        User user = User.builder()
                .username(username)
                .email(username + "@example.com")
                .passwordHash("hash")
                .failedLoginCount(0)
                .status(UserStatus.ACTIVE)
                .tokenVersion(0)
                .build();
        return userRepository.saveAndFlush(user);
    }

    private String uniqueUsername() {
        return "admin-" + UUID.randomUUID();
    }

    private LoginRequest buildLoginRequest(String username, String password) {
        LoginRequest request = new LoginRequest();
        request.setUsername(username);
        request.setPassword(password);
        return request;
    }

    private HttpServletRequest buildRequest() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("127.0.0.1");
        request.addHeader("User-Agent", "JUnit");
        return request;
    }
}
