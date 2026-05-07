package com.crm.retail.security.filter;

import com.crm.retail.modules.auth.service.RevokedTokenService;
import com.crm.retail.security.jwt.JwtProvider;
import com.crm.retail.security.userdetail.CustomUserDetails;
import com.crm.retail.security.userdetail.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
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
                setAuthentication(token, request);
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

    private void setAuthentication(String token, HttpServletRequest request) {
        String username = jwtProvider.extractUsername(token);

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            log.debug("Setting authentication for user: {}", username);

            // 1. Check if token is blacklisted (Revoked) - Encapsulated in Service
            String jti = jwtProvider.extractJti(token);
            if (revokedTokenService.isRevoked(jti)) {
                log.warn("Access token is revoked: jti={}", jti);
                return; // Block request
            }

            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            // 2. Verify tokenVersion matches the current version in DB
            if (userDetails instanceof CustomUserDetails customUserDetails) {
                Integer tokenVersion = jwtProvider.extractVersion(token);
                int dbVersion = customUserDetails.getUser().getTokenVersion();
                if (tokenVersion == null || tokenVersion != dbVersion) {
                    log.warn("Token version mismatch for user: {}. Token: {}, DB: {}",
                            username, tokenVersion, dbVersion);
                    return; // Reject — token has been invalidated
                }
            }

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null,
                    userDetails.getAuthorities());

            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
    }
}
