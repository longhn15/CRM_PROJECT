package com.crm.retail.modules.audit.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.audit.dto.response.AuditLogResponse;
import com.crm.retail.modules.audit.entity.AuditLog;
import com.crm.retail.modules.audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/v1/audit")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping("/logs")
    @PreAuthorize("hasAuthority('AUDIT:READ')")
    public ApiSuccessResponse<Page<AuditLogResponse>> getAuditLogs(Pageable pageable) {
        Page<AuditLog> logs = auditLogService.getAuditLogs(pageable);
        Page<AuditLogResponse> responses = logs.map(this::mapToResponse);
        return ApiSuccessResponse.of(responses, HttpStatus.OK, "Lấy danh sách audit logs thành công");
    }

    @GetMapping("/logs/user/{userId}")
    @PreAuthorize("hasAuthority('AUDIT:READ')")
    public ApiSuccessResponse<Page<AuditLogResponse>> getAuditLogsByUser(@PathVariable String userId, Pageable pageable) {
        Page<AuditLog> logs = auditLogService.getAuditLogsByUser(userId, pageable);
        Page<AuditLogResponse> responses = logs.map(this::mapToResponse);
        return ApiSuccessResponse.of(responses, HttpStatus.OK, "Lấy audit logs theo người dùng thành công");
    }

    @GetMapping("/logs/entity/{entityType}")
    @PreAuthorize("hasAuthority('AUDIT:READ')")
    public ApiSuccessResponse<Page<AuditLogResponse>> getAuditLogsByEntityType(@PathVariable String entityType, Pageable pageable) {
        Page<AuditLog> logs = auditLogService.getAuditLogsByEntityType(entityType, pageable);
        Page<AuditLogResponse> responses = logs.map(this::mapToResponse);
        return ApiSuccessResponse.of(responses, HttpStatus.OK, "Lấy audit logs theo loại entity thành công");
    }

    @GetMapping("/logs/date-range")
    @PreAuthorize("hasAuthority('AUDIT:READ')")
    public ApiSuccessResponse<Page<AuditLogResponse>> getAuditLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            Pageable pageable) {
        Page<AuditLog> logs = auditLogService.getAuditLogsByDateRange(startDate, endDate, pageable);
        Page<AuditLogResponse> responses = logs.map(this::mapToResponse);
        return ApiSuccessResponse.of(responses, HttpStatus.OK, "Lấy audit logs theo khoảng thời gian thành công");
    }

    private AuditLogResponse mapToResponse(AuditLog auditLog) {
        return AuditLogResponse.builder()
                .id(auditLog.getId())
                .userId(auditLog.getUserId())
                .username(auditLog.getUsername())
                .action(auditLog.getAction())
                .entityType(auditLog.getEntityType())
                .entityId(auditLog.getEntityId())
                .entityName(auditLog.getEntityName())
                .oldValue(auditLog.getOldValue())
                .newValue(auditLog.getNewValue())
                .description(auditLog.getDescription())
                .ipAddress(auditLog.getIpAddress())
                .timestamp(auditLog.getTimestamp())
                .build();
    }
}