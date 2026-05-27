package com.crm.retail.modules.warehouse.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReceiveItemRequest {

    @NotBlank(message = "Variant ID is required")
    private String variantId;

    private String purchaseOrderItemId;

    @Builder.Default
    private String batchCode = "N/A";

    private LocalDate expiryDate;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be greater than 0")
    private Integer actualQty;

    @NotNull(message = "Unit cost is required")
    @Min(value = 0, message = "Unit cost must be positive")
    private BigDecimal unitCost;
}
