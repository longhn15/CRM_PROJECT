package com.crm.retail.modules.auth.service.impl;

import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.config.AppProperties;
import com.crm.retail.modules.auth.dto.LoginRequest;
import com.crm.retail.modules.auth.dto.LoginResponse;
import com.crm.retail.modules.auth.dto.RefreshTokenRequest;
import com.crm.retail.modules.auth.service.AuthService;
import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.entity.RefreshToken;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.mapper.UserMapper;
import com.crm.retail.modules.user.repository.RefreshTokenRepository;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AppProperties appProperties;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        // Delegate credential verification to Spring Security (throws on failure)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        User user = userRepository.findByUsernameWithPermissions(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", request.getUsername()));

        // Update last login timestamp
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user.getUsername(), user.getId());
        String refreshToken = createRefreshToken(user);

        List<String> permissions = user.getRole().getRolePermissions().stream()
                .map(rp -> rp.getPermission().getCode())
                .collect(Collectors.toList());

        logger.info("User logged in: {}", user.getUsername());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(appProperties.getSecurity().getJwt().getAccessTokenExpirationMs() / 1000)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .fullName(user.getFullName())
                        .role(user.getRole().getCode())
                        .permissions(permissions)
                        .build())
                .build();
    }

    @Override
    @Transactional
    public LoginResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken stored = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new BusinessException("INVALID_TOKEN", "Refresh token not found"));

        if (stored.isRevoked()) {
            throw new BusinessException("TOKEN_REVOKED", "Refresh token has been revoked");
        }
        if (stored.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new BusinessException("TOKEN_EXPIRED", "Refresh token has expired");
        }

        User user = stored.getUser();
        // Revoke old token before issuing new pair (token rotation)
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getUsername(), user.getId());
        String newRefreshToken = createRefreshToken(user);

        List<String> permissions = user.getRole().getRolePermissions().stream()
                .map(rp -> rp.getPermission().getCode())
                .collect(Collectors.toList());

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .expiresIn(appProperties.getSecurity().getJwt().getAccessTokenExpirationMs() / 1000)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .fullName(user.getFullName())
                        .role(user.getRole().getCode())
                        .permissions(permissions)
                        .build())
                .build();
    }

    @Override
    @Transactional
    public void logout(Long userId) {
        // Revoke all active refresh tokens for the user
        refreshTokenRepository.revokeAllByUserId(userId);
        logger.info("User {} logged out", userId);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        return userMapper.toUserResponse(user);
    }

    private String createRefreshToken(User user) {
        long expirationMs = appProperties.getSecurity().getJwt().getRefreshTokenExpirationMs();
        RefreshToken token = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiredAt(LocalDateTime.now().plusSeconds(expirationMs / 1000))
                .revoked(false)
                .build();
        return refreshTokenRepository.save(token).getToken();
    }
}
