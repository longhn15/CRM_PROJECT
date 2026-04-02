package com.crm.retail.modules.promotion.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ValidatePromotionRequest {

    @NotBlank(message = "Promotion code is required")
    private String promotionCode;

    @NotNull(message = "Subtotal is required")
    @DecimalMin(value = "0.0")
    private BigDecimal subtotal;
}
