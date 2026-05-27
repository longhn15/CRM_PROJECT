package com.crm.retail.modules.warehouse.dto.request;

import com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsReceiptSearchRequest {

    private String keyword;
    private String storeId;
    private GoodsReceiptStatus status;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    @Builder.Default
    private Integer page = 1;

    @Builder.Default
    private Integer size = 10;
}
