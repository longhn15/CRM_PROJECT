package com.crm.retail.modules.catalog.dto.response;

import com.crm.retail.modules.catalog.constant.UnitStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UnitResponse {
    private String id;
    private String code;
    private String name;
    private UnitStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
