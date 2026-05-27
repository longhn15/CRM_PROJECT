package com.crm.retail.modules.store.dto.request;

import com.crm.retail.modules.store.constant.StoreVariantStatus;
import jakarta.validation.constraints.Min;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateStoreVariantRequest {

    private StoreVariantStatus status;

    private Boolean isSellable;

    private Boolean isDisplayed;

    @Min(value = 0, message = "Reorder point cannot be negative")
    private Integer reorderPoint;

    @Min(value = 0, message = "Safety stock cannot be negative")
    private Integer safetyStock;
}
