package com.crm.retail.job;

import com.crm.retail.modules.auth.repository.AuthSessionRepository;
import com.crm.retail.modules.auth.repository.RevokedAccessTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Component
@RequiredArgsConstructor
@Slf4j
public class AuthCleanupJob {

    private final AuthSessionRepository authSessionRepository;
    private final RevokedAccessTokenRepository revokedAccessTokenRepository;

    // Chạy vào 2:00 sáng mỗi ngày
    @Scheduled(cron = "0 0 2 * * ?")
    public void cleanupExpiredSessions() {
        log.info("Starting AuthSession cleanup job...");
        LocalDateTime cutoffDate = LocalDateTime.now(ZoneOffset.UTC).minusDays(30);
        int totalDeleted = 0;
        int deletedCount;
        int batchSize = 1000;

        do {
            deletedCount = authSessionRepository.deleteExpiredSessionsBatch(cutoffDate, batchSize);
            totalDeleted += deletedCount;
            if (deletedCount > 0) {
                log.info("Deleted {} expired sessions in this batch. Total: {}", deletedCount, totalDeleted);
                try {
                    // Cho DB nghỉ 500ms giữa các batch để tránh overload
                    Thread.sleep(500);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    log.error("Cleanup job interrupted", e);
                    break;
                }
            }
        } while (deletedCount == batchSize);

        log.info("Finished AuthSession cleanup. Total deleted: {} sessions expired before {}", totalDeleted, cutoffDate);
    }

    // Chạy vào 3:00 sáng mỗi ngày cho revoked access tokens
    @Scheduled(cron = "0 0 3 * * ?")
    public void cleanupRevokedAccessTokens() {
        log.info("Starting RevokedAccessToken cleanup job...");
        // Với access token, chỉ cần hết hạn là xoá luôn (vì client không thể xài JWT đã hết hạn)
        // Nhưng để an toàn, vẫn xoá những token đã hết hạn trước 30 ngày tương tự session.
        LocalDateTime cutoffDate = LocalDateTime.now(ZoneOffset.UTC).minusDays(30);
        int totalDeleted = 0;
        int deletedCount;
        int batchSize = 1000;

        do {
            deletedCount = revokedAccessTokenRepository.deleteExpiredTokensBatch(cutoffDate, batchSize);
            totalDeleted += deletedCount;
            if (deletedCount > 0) {
                log.info("Deleted {} expired revoked tokens in this batch. Total: {}", deletedCount, totalDeleted);
                try {
                    Thread.sleep(500);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    log.error("Cleanup job interrupted", e);
                    break;
                }
            }
        } while (deletedCount == batchSize);

        log.info("Finished RevokedAccessToken cleanup. Total deleted: {} tokens expired before {}", totalDeleted, cutoffDate);
    }
}
