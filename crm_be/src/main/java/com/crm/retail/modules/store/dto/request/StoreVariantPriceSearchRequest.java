package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import lombok.*;

import org.springframework.format.annotation.DateTimeFormat;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariantPriceSearchRequest {

    private String storeId;
    private String variantId;
    private StoreVariantPriceStatus status;
    private java.math.BigDecimal sellingPrice;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime fromDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime toDate;

    private int page = 1;
    private int size = 10;
    private Boolean includeDeleted;
}
