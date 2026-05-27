package com.crm.retail.modules.store.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignVariantItem {

    @NotBlank(message = "Variant ID is required")
    private String variantId;

    @NotBlank(message = "Product ID is required")
    private String productId;

    @Builder.Default
    private Boolean isSellable = true;

    @Builder.Default
    private Boolean isDisplayed = true;

    @Builder.Default
    @Min(value = 0, message = "Reorder point cannot be negative")
    private Integer reorderPoint = 0;

    @Builder.Default
    @Min(value = 0, message = "Safety stock cannot be negative")
    private Integer safetyStock = 0;
}
