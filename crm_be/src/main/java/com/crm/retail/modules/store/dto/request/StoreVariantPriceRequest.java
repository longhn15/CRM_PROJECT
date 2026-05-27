package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariantPriceRequest {

    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Selling price must be greater than or equal to 0")
    private BigDecimal sellingPrice;

    private String currency;

    @NotNull(message = "Start date time is required")
    private LocalDateTime startAt;

    private LocalDateTime endAt;

    private StoreVariantPriceStatus status;
}
