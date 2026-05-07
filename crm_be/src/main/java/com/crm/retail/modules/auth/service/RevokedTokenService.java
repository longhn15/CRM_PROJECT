package com.crm.retail.modules.auth.service;

import com.crm.retail.modules.user.entity.User;
import java.time.LocalDateTime;

public interface RevokedTokenService {
    /**
     * Thu hồi Access Token và lưu vào Blacklist (Redis + DB)
     */
    void revokeAccessToken(String jti, LocalDateTime expiresAt, User user);

    /**
     * Kiểm tra Access Token có bị thu hồi hay không
     */
    boolean isRevoked(String jti);
}
