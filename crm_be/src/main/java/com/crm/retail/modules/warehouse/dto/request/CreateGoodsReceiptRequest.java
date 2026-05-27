package com.crm.retail.modules.warehouse.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateGoodsReceiptRequest {

    private String purchaseOrderId;

    @NotBlank(message = "Store ID is required")
    private String storeId;

    private String note;

    @NotEmpty(message = "Items list cannot be empty")
    @Valid
    private List<ReceiveItemRequest> items;
}
