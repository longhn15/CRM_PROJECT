package com.crm.retail.modules.catalog.dto.response;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CategoryResponse {
    private String id;
    private String code;
    private String name;
    private String description;
    private CategoryStatus status;
    private String parentId;
    private String parentName;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
