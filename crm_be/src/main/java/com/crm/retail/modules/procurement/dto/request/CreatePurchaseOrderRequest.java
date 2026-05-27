package com.crm.retail.modules.procurement.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class CreatePurchaseOrderRequest {

    @Size(max = 50, message = "Mã đơn hàng không được vượt quá 50 ký tự")
    private String code;

    @NotBlank(message = "Nhà cung cấp không được để trống")
    private String supplierId;

    @NotBlank(message = "Kho/Cửa hàng nhận hàng không được để trống")
    private String storeId;

    @NotNull(message = "Ngày đặt hàng không được để trống")
    private LocalDate orderDate;

    private LocalDate expectedDeliveryDate;

    @Min(value = 0, message = "Hạn thanh toán không được là số âm")
    private Integer paymentTermDays = 0;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tiền chiết khấu đơn hàng không được âm")
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @DecimalMin(value = "0.0", inclusive = true, message = "Phí vận chuyển không được âm")
    private BigDecimal shippingFee = BigDecimal.ZERO;

    private String note;

    @NotEmpty(message = "Danh sách sản phẩm nhập không được để trống")
    @Valid
    private List<CreatePurchaseOrderItemRequest> items;
}
