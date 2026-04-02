package com.crm.retail.modules.promotion.dto;

import com.crm.retail.common.constant.DiscountType;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class CreatePromotionRequest {

    @NotBlank(message = "Promotion code is required")
    @Size(max = 50)
    private String promotionCode;

    @NotBlank(message = "Promotion name is required")
    @Size(max = 150)
    private String name;

    @NotNull(message = "Discount type is required")
    private DiscountType discountType;

    @NotNull(message = "Discount value is required")
    @DecimalMin(value = "0.01", message = "Discount value must be > 0")
    private BigDecimal discountValue;

    @DecimalMin(value = "0.0")
    private BigDecimal minOrderValue = BigDecimal.ZERO;

    @NotNull(message = "Start date is required")
    private LocalDateTime startAt;

    @NotNull(message = "End date is required")
    private LocalDateTime endAt;

    @Size(max = 255)
    private String description;
}
