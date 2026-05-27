package com.crm.retail.modules.store.dto.response;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentResponse {
    private String id;
    private String storeId;
    private String storeCode;
    private String storeName;
    private String staffId;
    private String staffName;
    private String employeeCode;
    private String position;
    private LocalDate joinedAt;
    private LocalDate leftAt;
    private AssignmentStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
}
