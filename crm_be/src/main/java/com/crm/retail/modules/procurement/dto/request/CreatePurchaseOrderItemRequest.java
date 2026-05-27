package com.crm.retail.modules.procurement.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreatePurchaseOrderItemRequest {

    @NotBlank(message = "ID phiên bản sản phẩm không được để trống")
    private String variantId;

    @NotNull(message = "Số lượng đặt hàng không được để trống")
    @Min(value = 1, message = "Số lượng đặt hàng phải lớn hơn 0")
    private Integer orderedQty;

    @NotNull(message = "Đơn giá không được để trống")
    @DecimalMin(value = "0.0", inclusive = true, message = "Đơn giá không được âm")
    private BigDecimal unitCost;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tỷ lệ chiết khấu không được âm")
    @DecimalMax(value = "100.0", inclusive = true, message = "Tỷ lệ chiết khấu không được vượt quá 100%")
    private BigDecimal discountRate = BigDecimal.ZERO;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tỷ lệ thuế không được âm")
    @DecimalMax(value = "100.0", inclusive = true, message = "Tỷ lệ thuế không được vượt quá 100%")
    private BigDecimal taxRate = BigDecimal.ZERO;
}
