package com.crm.retail.modules.procurement.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReceivePurchaseOrderItemRequest {

    @NotBlank(message = "ID dòng sản phẩm đặt hàng không được để trống")
    private String itemId;

    @NotNull(message = "Số lượng nhập kho thực tế không được để trống")
    @Min(value = 0, message = "Số lượng nhập kho thực tế không được âm")
    private Integer receivedQty;
}
