package com.crm.retail.modules.promotion.dto;

import com.crm.retail.common.constant.DiscountType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class PromotionResponse {
    private Long id;
    private String promotionCode;
    private String name;
    private DiscountType discountType;
    private BigDecimal discountValue;
    private BigDecimal minOrderValue;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private String status;
    private String description;
    private LocalDateTime createdAt;
}
