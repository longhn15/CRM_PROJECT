package com.crm.retail.modules.auth.repository;

import com.crm.retail.modules.auth.entity.AuthSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {

    /**
     * Tìm session theo refresh_jti (lookup key cho token rotation).
     */
    Optional<AuthSession> findByRefreshJti(String refreshJti);

    /**
     * Tìm session theo hash của refresh token.
     */
    Optional<AuthSession> findByRefreshTokenHash(String refreshTokenHash);

    /**
     * Tìm tất cả session thuộc cùng token family (dùng khi phát hiện token reuse).
     */
    List<AuthSession> findByTokenFamily(String tokenFamily);

    /**
     * Revoke toàn bộ session trong cùng token family (phát hiện token reuse →
     * compromised).
     */
    @Modifying(clearAutomatically = true)
    @Query("UPDATE AuthSession s SET s.revokedAt = :revokedAt WHERE s.tokenFamily = :tokenFamily AND s.revokedAt IS NULL")
    int revokeByTokenFamily(@Param("tokenFamily") String tokenFamily, @Param("revokedAt") LocalDateTime revokedAt);

    /**
     * Tìm tất cả session active (chưa bị revoke, chưa hết hạn) của user.
     */
    @Query("SELECT s FROM AuthSession s WHERE s.user.id = :userId AND s.revokedAt IS NULL AND s.expiresAt > :now")
    List<AuthSession> findActiveSessionsByUserId(@Param("userId") String userId, @Param("now") LocalDateTime now);

    /**
     * Xóa các session đã hết hạn trước một thời điểm nhất định (Theo batch)
     */
    @Modifying
    @Query(value = "DELETE FROM auth_sessions WHERE expires_at < :cutoffDate LIMIT :batchSize", nativeQuery = true)
    int deleteExpiredSessionsBatch(@Param("cutoffDate") LocalDateTime cutoffDate, @Param("batchSize") int batchSize);
}
