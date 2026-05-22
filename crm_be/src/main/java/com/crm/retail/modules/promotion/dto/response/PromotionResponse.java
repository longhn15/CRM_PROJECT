package com.crm.retail.modules.promotion.dto.response;

import com.crm.retail.modules.promotion.entity.PromotionType;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
public class PromotionResponse {
    private String id;
    private String code;
    private String name;
    private String description;
    private PromotionType type;
    private BigDecimal value;
    private BigDecimal maxDiscount;
    private BigDecimal minOrderValue;
    private boolean active;
    private LocalDateTime startAt;
    private LocalDateTime endAt;

}
