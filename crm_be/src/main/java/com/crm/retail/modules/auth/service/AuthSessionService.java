package com.crm.retail.modules.auth.service;

public interface AuthSessionService {
    /**
     * Hủy toàn bộ session trong cùng family.
     * Sử dụng REQUIRES_NEW để đảm bảo lệnh này luôn được COMMIT,
     * kể cả khi transaction gọi nó bị ROLLBACK.
     */
    void revokeFamily(String tokenFamily);
}
