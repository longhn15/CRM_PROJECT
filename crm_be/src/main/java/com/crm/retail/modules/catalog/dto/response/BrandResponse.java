package com.crm.retail.modules.catalog.dto.response;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BrandResponse {
    private String id;
    private String code;
    private String name;
    private BrandStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
