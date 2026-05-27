package com.crm.retail.modules.procurement.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PurchaseOrderItemResponse {
    private String id;
    private String variantId;
    private String variantNameSnapshot;
    private String skuSnapshot;
    private String unitName;
    private Integer orderedQty;
    private Integer receivedQty;
    private BigDecimal unitCost;
    private BigDecimal discountRate;
    private BigDecimal discountAmount;
    private BigDecimal taxRate;
    private BigDecimal taxAmount;
    private BigDecimal lineTotal;
    private LocalDateTime createdAt;
    private String createdBy;
}
