package com.crm.retail.modules.auth.service.impl;

import com.crm.retail.modules.auth.constant.RevocationReason;
import com.crm.retail.common.service.RedisService;
import com.crm.retail.modules.auth.entity.RevokedAccessToken;
import com.crm.retail.modules.auth.repository.RevokedAccessTokenRepository;
import com.crm.retail.modules.auth.service.RevokedTokenService;
import com.crm.retail.modules.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class RevokedTokenServiceImpl implements RevokedTokenService {

    private final RedisService redisService;
    private final RevokedAccessTokenRepository revokedAccessTokenRepository;
    private static final String BLACKLIST_KEY = "auth:blacklist:%s";

    @Override
    @Transactional
    public void revokeAccessToken(String jti, LocalDateTime expiresAt, User user) {
        // 1. Save to DB (Persistent Audit)
        if (!revokedAccessTokenRepository.existsByAccessJti(jti)) {
            RevokedAccessToken revokedToken = RevokedAccessToken.builder()
                    .user(user)
                    .accessJti(jti)
                    .reason(RevocationReason.LOGOUT)
                    .expiresAt(expiresAt)
                    .revokedAt(LocalDateTime.now(ZoneOffset.UTC))
                    .createdBy(user)
                    .build();
            revokedAccessTokenRepository.save(revokedToken);
        }

        // 2. Save to Redis (Fast Filter)
        String blacklistKey = String.format(BLACKLIST_KEY, jti);

        long ttlSeconds = Duration.between(LocalDateTime.now(ZoneOffset.UTC), expiresAt).getSeconds();

        if (ttlSeconds > 0) {
            redisService.setEx(blacklistKey, "revoked", ttlSeconds, TimeUnit.SECONDS);
            log.info("Token revoked and cached in Redis: jti={}, ttl={}s", jti, ttlSeconds);
        }
    }

    @Override
    public boolean isRevoked(String jti) {
        String blacklistKey = String.format(BLACKLIST_KEY, jti);

        // Kiểm tra Redis cache
        if (redisService.hasKey(blacklistKey)) {
            return true;
        }

        // Kiểm tra DB
        return revokedAccessTokenRepository.findByAccessJti(jti)
                .filter(token -> token.getExpiresAt().isAfter(LocalDateTime.now(ZoneOffset.UTC)))
                .map(token -> {
                    // Re-warm Redis cache to avoid future DB hits
                    long ttlSeconds = Duration.between(LocalDateTime.now(ZoneOffset.UTC), token.getExpiresAt())
                            .getSeconds();
                    if (ttlSeconds > 0) {
                        redisService.setEx(blacklistKey, "revoked", ttlSeconds, TimeUnit.SECONDS);
                        log.warn("Re-cached revoked token from DB (Redis miss): jti={}", jti);
                    }
                    return true;
                })
                .orElse(false);
    }

}
