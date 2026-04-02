package com.crm.retail.modules.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class TopProductResponse {
    private Long productId;
    private String productName;
    private String sku;
    private Long totalQuantity;
    private BigDecimal totalRevenue;
}
