package com.crm.retail.filter;

import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.response.ApiErrorResponse;
import com.crm.retail.common.util.RequestUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RateLimit extends OncePerRequestFilter {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String RL_IP_KEY = "rl:%s:ip:%s";
    private static final String RL_IDENTITY_KEY = "rl:%s:%s:%s";

    enum KeyType { EMAIL, PHONE, DEVICE_ID }

    @Getter
    @AllArgsConstructor
    static class IpRule {
        private final long maxRequests;
        private final long windowSec;
    }

    @Getter
    @AllArgsConstructor
    static class Layer2Rule {
        private final KeyType type;
        private final long maxRequests;
        private final long windowSec;
    }

    private static final String SLIDING_WINDOW_SCRIPT = """
            local key = KEYS[1]
            local now = tonumber(ARGV[1])
            local windowStart = tonumber(ARGV[2])
            local windowSec = tonumber(ARGV[3])
            local maxRequests = tonumber(ARGV[4])
            local member = ARGV[5]
            
            redis.call('ZREMRANGEBYSCORE', key, 0, windowStart)
            redis.call('ZADD', key, now, member)
            redis.call('EXPIRE', key, windowSec + 2)
            local count = redis.call('ZCARD', key)
            
            return count
            """;

    // =====================================================================
    // List 1: rate limit theo IP
    // =====================================================================
    
    private static final Map<String, IpRule> IP_RULES = Map.of(
            "/api/v1/auth/login",           new IpRule(2L, 60L),
            "/api/v1/auth/resend-setup-email",   new IpRule(20L, 60L),
            "/api/v1/auth/forgot-password", new IpRule(20L, 3600L),
            "/api/v1/auth/signup",          new IpRule(5L,  3600L)
    );

    // =====================================================================
    // List 2: mỗi endpoint chỉ 1 rule duy nhất
    // =====================================================================
    
    private static final Map<String, Layer2Rule> LAYER2_RULES = Map.of(
            "/api/v1/auth/resend-setup-email",   new Layer2Rule(KeyType.EMAIL, 1L, 60L),
            "/api/v1/auth/forgot-password", new Layer2Rule(KeyType.EMAIL, 1L, 60L),
            "/api/v1/auth/signup",          new Layer2Rule(KeyType.EMAIL, 3L, 3600L)
    );

    // =====================================================================
    // Filter logic
    // =====================================================================

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String path = request.getServletPath();

        IpRule ipRule = IP_RULES.get(path);
        if (ipRule == null) {
            filterChain.doFilter(request, response);
            return;
        }

        Layer2Rule layer2Rule = LAYER2_RULES.get(path);
        HttpServletRequest requestToUse = (layer2Rule != null)
                ? new CachedBodyRequestWrapper(request)
                : request;

        // Simplify path for key (e.g., /api/v1/auth/login -> auth:login)
        String pathKey = path.replace("/api/v1/", "").replace("/", ":");
        if (pathKey.startsWith(":")) pathKey = pathKey.substring(1);

        // Tầng 1: IP
        String ipKey = String.format(RL_IP_KEY, pathKey, RequestUtils.extractIpAddress(requestToUse));
        if (!isAllowed(ipKey, ipRule.getMaxRequests(), ipRule.getWindowSec())) {
            writeError(response, path, "Quá nhiều request, vui lòng thử lại sau!");
            return;
        }

        // Tầng 2: email/phone/deviceId
        if (layer2Rule != null) {
            Optional<String> value = extractByType(layer2Rule.getType(), requestToUse);
            if (value.isPresent()) {
                String key = String.format(RL_IDENTITY_KEY, pathKey, layer2Rule.getType().name().toLowerCase(), value.get());
                if (!isAllowed(key, layer2Rule.getMaxRequests(), layer2Rule.getWindowSec())) {
                    writeError(response, path, "Quá nhiều request, vui lòng thử lại sau!");
                    return;
                }
            }
        }

        filterChain.doFilter(requestToUse, response);
    }

    private Optional<String> extractByType(KeyType type, HttpServletRequest request) {
        return switch (type) {
            case EMAIL     -> extractBodyField("email", request);
            case PHONE     -> extractBodyField("phone", request);
            case DEVICE_ID -> Optional.ofNullable(request.getHeader("X-Device-Id"))
                                      .filter(v -> !v.isBlank());
        };
    }

    private Optional<String> extractBodyField(String field, HttpServletRequest request) {
        String param = request.getParameter(field);
        if (param != null && !param.isBlank()) return Optional.of(param.trim().toLowerCase());

        if (request instanceof CachedBodyRequestWrapper cached) {
            try {
                JsonNode node = objectMapper.readTree(cached.getBodyAsString());
                JsonNode fieldNode = node.get(field);
                if (fieldNode != null && !fieldNode.isNull()) {
                    return Optional.of(fieldNode.asText().trim().toLowerCase());
                }
            } catch (Exception ignored) {}
        }

        return Optional.empty();
    }

    private boolean isAllowed(String key, long maxRequests, long windowSec) {
        long now = System.currentTimeMillis();
        long windowStart = now - (windowSec * 1000);
        String member = now + ":" + System.nanoTime();

        RedisScript<Long> script = RedisScript.of(SLIDING_WINDOW_SCRIPT, Long.class);

        Long count = redisTemplate.execute(
                script,
                List.of(key),
                String.valueOf(now),
                String.valueOf(windowStart),
                String.valueOf(windowSec),
                String.valueOf(maxRequests),
                member
        );

        return count == null || count <= maxRequests;
    }

    private void writeError(HttpServletResponse response, String path, String message) throws IOException {
        ApiErrorResponse err = ApiErrorResponse.builder()
                .status(HttpStatus.TOO_MANY_REQUESTS.value())
                .code(ErrorCode.TOO_MANY_REQUESTS.getCode())
                .message(message)
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();

        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(err));
    }
}
