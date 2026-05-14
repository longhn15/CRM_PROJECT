package com.crm.retail.modules.iam.dto.response;

import java.time.LocalDateTime;

import com.crm.retail.modules.iam.constant.OverrideType;
import com.crm.retail.modules.iam.constant.PermissionScope;

import lombok.Data;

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
    private OverrideType overrideType;
    
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
