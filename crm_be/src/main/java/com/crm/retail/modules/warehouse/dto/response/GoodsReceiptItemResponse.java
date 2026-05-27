package com.crm.retail.modules.warehouse.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsReceiptItemResponse {
    private String id;
    private String variantId;
    private String purchaseOrderItemId;
    private String batchCode;
    private LocalDate expiryDate;
    private Integer actualQty;
    private BigDecimal unitCost;
}
