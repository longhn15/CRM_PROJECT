package com.crm.retail.modules.store.dto.response;

import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import lombok.*;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreResponse {
    private String id;
    private String code;
    private String name;
    private StoreType type;
    private String phone;
    private String email;
    private String addressLine;
    private String ward;
    private String district;
    private String province;
    private StoreStatus status;
    private LocalTime openedAt;
    private LocalTime closedAt;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
