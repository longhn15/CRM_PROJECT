package com.crm.retail.modules.iam.dto.response;

import com.crm.retail.modules.iam.constant.PermissionScope;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PermissionResponse {
    private String id;
    private String code;
    private String name;
    private String resourceId;
    private String resourceCode;
    private String resourceName;
    private String actionId;
    private String actionCode;
    private String actionName;
    private PermissionScope scope;
    private String description;
    private Boolean isAllowed;
    
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
