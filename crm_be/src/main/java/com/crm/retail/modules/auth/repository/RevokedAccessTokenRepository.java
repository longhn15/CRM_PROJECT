package com.crm.retail.modules.auth.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.crm.retail.modules.auth.entity.RevokedAccessToken;

@Repository
public interface RevokedAccessTokenRepository extends JpaRepository<RevokedAccessToken, String> {
    
    boolean existsByAccessJti(String accessJti);
    
    Optional<RevokedAccessToken> findByAccessJti(String accessJti);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query(value = "DELETE FROM revoked_access_tokens WHERE expires_at < :cutoffDate LIMIT 1000", nativeQuery = true)
    int deleteExpiredTokensBatch(@org.springframework.data.repository.query.Param("cutoffDate") java.time.LocalDateTime cutoffDate);
}
