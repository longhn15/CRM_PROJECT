package com.crm.retail.security.filter;

import com.crm.retail.common.service.RedisService;
import com.crm.retail.security.jwt.JwtProvider;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Component
@RequiredArgsConstructor
@Slf4j
public class ActiveSessionFilter extends OncePerRequestFilter {

    private final JwtProvider jwtProvider;
    private final RedisService redisService;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    private static final String SESSION_ACTIVE_KEY = "session:active:%s";

    @org.springframework.beans.factory.annotation.Value("${app.jwt.session-ttl-minutes:30}")
    private long sessionTtlMinutes;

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
                String tokenFamily = jwtProvider.extractTokenFamily(token);
                if (tokenFamily != null) {
                    String redisKey = String.format(SESSION_ACTIVE_KEY, tokenFamily);
                    String sessionData = redisService.get(redisKey);

                    if (sessionData != null) {
                        // BƯỚC 2: Có key -> reset TTL và cho qua
                        redisService.expire(redisKey, sessionTtlMinutes, TimeUnit.MINUTES);
                        log.debug("Session active in Redis for family: {}", tokenFamily);
                    } else {
                        // BƯỚC 3: Redis miss -> Chặn request
                        log.warn("Session expired or missing in Redis for family: {}", tokenFamily);
                        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Session expired or missing in Redis");
                        return;
                    }
                }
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

        return isPublic;
    }

    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
