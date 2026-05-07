package com.crm.retail.modules.iam.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ResourceResponse {
    private String id;
    private String moduleId;
    private String moduleCode;
    private String moduleName;
    private String code;
    private String name;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
