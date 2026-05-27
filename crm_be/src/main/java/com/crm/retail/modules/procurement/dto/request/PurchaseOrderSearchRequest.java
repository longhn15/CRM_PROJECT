package com.crm.retail.modules.procurement.dto.request;

import com.crm.retail.modules.procurement.constant.PurchaseOrderStatus;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseOrderSearchRequest {

    private String keyword;
    private String storeId;
    private String supplierId;
    private PurchaseOrderStatus status;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
