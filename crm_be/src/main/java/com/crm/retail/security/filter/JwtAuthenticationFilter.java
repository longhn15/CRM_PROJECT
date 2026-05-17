package com.crm.retail.security.filter;

import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.response.ApiErrorResponse;
import com.crm.retail.modules.auth.service.RevokedTokenService;
import com.crm.retail.security.jwt.JwtProvider;
import com.crm.retail.security.userdetail.CustomUserDetails;
import com.crm.retail.security.userdetail.CustomUserDetailsService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtProvider jwtProvider;
    private final CustomUserDetailsService userDetailsService;
    private final RevokedTokenService revokedTokenService;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    private static final List<PublicEndpoint> PUBLIC_ENDPOINTS = Arrays.asList(
            new PublicEndpoint("/api/v1/auth/login", "POST"),
            new PublicEndpoint("/api/v1/auth/signup", "POST"),
            new PublicEndpoint("/api/v1/auth/refresh", "POST"),
            new PublicEndpoint("/api/v1/auth/forgot-password", "POST"),
            new PublicEndpoint("/api/v1/auth/verify-otp", "POST"),
            new PublicEndpoint("/api/v1/auth/reset-password", "POST"),
            new PublicEndpoint("/api/v1/auth/setup-password", "POST"),
            new PublicEndpoint("/api/v1/public/**", null),
            new PublicEndpoint("/swagger-ui/**", null),
            new PublicEndpoint("/v3/api-docs/**", null));

    @RequiredArgsConstructor
    private static class PublicEndpoint {
        private final String pattern;
        private final String method;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {
        String token = extractToken(request);

        if (token != null && jwtProvider.validateToken(token)) {
            String tokenType = jwtProvider.extractTokenType(token);
            if ("ACCESS".equalsIgnoreCase(tokenType)) {
                log.debug("Valid Access Token found for request: {}", request.getServletPath());
                if (!setAuthentication(token, request, response)) {
                    return; // Error response already sent, stop filter chain
                }
            } else {
                log.warn("Invalid token type: {} for request: {}", tokenType, request.getServletPath());
            }
        }

        filterChain.doFilter(request, response);
    }

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        String path = request.getServletPath();
        String method = request.getMethod();

        boolean isPublic = PUBLIC_ENDPOINTS.stream().anyMatch(endpoint -> pathMatcher.match(endpoint.pattern, path) &&
                (endpoint.method == null || endpoint.method.equalsIgnoreCase(method)));

        if (isPublic) {
            log.debug("Public endpoint detected, skipping JWT filter: {} {}", method, path);
        }

        return isPublic;
    }

    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }

    private boolean setAuthentication(String token, HttpServletRequest request, HttpServletResponse response) throws IOException {
        String username = jwtProvider.extractUsername(token);
        log.info("[AUTH DEBUG] Processing request for user: {}", username);

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                // 1. Check if token is blacklisted (Revoked)
                String jti = jwtProvider.extractJti(token);
                if (revokedTokenService.isRevoked(jti)) {
                    log.warn("[AUTH DEBUG] Access token is revoked: jti={}", jti);
                    sendErrorResponse(response, ErrorCode.SESSION_REVOKED, request.getServletPath());
                    return false;
                }

                UserDetails userDetails;
                try {
                    userDetails = userDetailsService.loadUserByUsername(username);
                    log.info("[AUTH DEBUG] User details loaded for: {}", username);
                } catch (UsernameNotFoundException e) {
                    log.warn("[AUTH DEBUG] User not found by username: {}. Redirecting to login.", username);
                    sendErrorResponse(response, ErrorCode.TOKEN_VERSION_MISMATCH, request.getServletPath());
                    return false;
                }

                // 2. Verify tokenVersion matches the current version in DB
                if (userDetails instanceof CustomUserDetails customUserDetails) {
                    Integer tokenVersion = jwtProvider.extractVersion(token);
                    int dbVersion = customUserDetails.getUser().getTokenVersion();
                    log.info("[AUTH DEBUG] Version Check - Token: {}, DB: {}", tokenVersion, dbVersion);
                    
                    if (tokenVersion == null || tokenVersion != dbVersion) {
                        log.warn("[AUTH DEBUG] Version Mismatch for user: {}. Token: {}, DB: {}",
                                username, tokenVersion, dbVersion);
                        sendErrorResponse(response, ErrorCode.TOKEN_VERSION_MISMATCH, request.getServletPath());
                        return false;
                    }
                }

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities());

                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
                log.info("[AUTH DEBUG] Authentication set successfully for: {}", username);
            } catch (Exception e) {
                log.error("[AUTH DEBUG] Critical Authentication error for {}: {}", username, e.getMessage());
                sendErrorResponse(response, ErrorCode.UNAUTHORIZED, request.getServletPath());
                return false;
            }
        }
        return true;
    }

    private void sendErrorResponse(HttpServletResponse response, ErrorCode errorCode, String path) throws IOException {
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setStatus(errorCode.getHttpStatus().value());
        ApiErrorResponse errorResponse = ApiErrorResponse.of(errorCode, path);
        objectMapper.writeValue(response.getWriter(), errorResponse);
        response.flushBuffer();
    }
}
