package com.crm.retail.modules.audit.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogResponse {

    private String id;
    private String userId;
    private String username;
    private String action;
    private String entityType;
    private String entityId;
    private String entityName;
    private String oldValue;
    private String newValue;
    private String description;
    private String ipAddress;
    private LocalDateTime timestamp;
}