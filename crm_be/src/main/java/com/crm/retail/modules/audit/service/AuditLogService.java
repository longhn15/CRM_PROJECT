package com.crm.retail.modules.audit.service;

import com.crm.retail.modules.audit.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;

public interface AuditLogService {

    void logRoleAction(String userId, String username, String action, String roleId, String roleName,
                       String oldValue, String newValue, String description, String ipAddress, String userAgent);

    void logPermissionAction(String userId, String username, String action, String permissionId, String permissionName,
                            String oldValue, String newValue, String description, String ipAddress, String userAgent);

    void logUserPermissionAction(String userId, String username, String action, String targetUserId,
                                String permissionId, String permissionName, String overrideType,
                                String oldValue, String newValue, String description, String ipAddress, String userAgent);

    Page<AuditLog> getAuditLogs(Pageable pageable);

    Page<AuditLog> getAuditLogsByUser(String userId, Pageable pageable);

    Page<AuditLog> getAuditLogsByEntityType(String entityType, Pageable pageable);

    Page<AuditLog> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);
}