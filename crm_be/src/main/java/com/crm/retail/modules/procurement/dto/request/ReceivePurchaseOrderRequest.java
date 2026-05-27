package com.crm.retail.modules.procurement.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class ReceivePurchaseOrderRequest {

    @NotEmpty(message = "Danh sách sản phẩm nhập kho thực tế không được để trống")
    @Valid
    private List<ReceivePurchaseOrderItemRequest> items;
}
