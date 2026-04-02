package com.crm.retail.modules.promotion.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class ValidatePromotionResponse {
    private boolean valid;
    private String message;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
}
