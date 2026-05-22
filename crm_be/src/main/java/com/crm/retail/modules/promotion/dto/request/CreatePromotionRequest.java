package com.crm.retail.modules.promotion.dto.request;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.crm.retail.modules.promotion.entity.PromotionType;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
public class CreatePromotionRequest {

    @NotBlank
    private String code;

    @NotBlank
    private String name;

    private String description;

    @NotNull
    private PromotionType type;

    @NotNull
    @DecimalMin("0")
    private BigDecimal value;

    @DecimalMin("0")
    private BigDecimal maxDiscount;

    @DecimalMin("0")
    private BigDecimal minOrderValue;

    private boolean active = true;

    private LocalDateTime startAt;
    private LocalDateTime endAt;
}
