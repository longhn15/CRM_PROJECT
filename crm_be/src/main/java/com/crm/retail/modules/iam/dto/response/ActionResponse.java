package com.crm.retail.modules.iam.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ActionResponse {
    private String id;
    private String code;
    private String name;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
