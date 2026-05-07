package com.crm.retail.modules.auth.repository;

import com.crm.retail.modules.auth.entity.RevokedAccessToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RevokedAccessTokenRepository extends JpaRepository<RevokedAccessToken, String> {
    
    boolean existsByAccessJti(String accessJti);
    
    Optional<RevokedAccessToken> findByAccessJti(String accessJti);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM revoked_access_tokens WHERE expires_at < :cutoffDate LIMIT :batchSize", nativeQuery = true)
    int deleteExpiredTokensBatch(@org.springframework.data.repository.query.Param("cutoffDate") java.time.LocalDateTime cutoffDate, @org.springframework.data.repository.query.Param("batchSize") int batchSize);
}
