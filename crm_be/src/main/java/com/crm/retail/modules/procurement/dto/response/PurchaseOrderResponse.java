package com.crm.retail.modules.procurement.dto.response;

import com.crm.retail.modules.procurement.constant.PurchaseOrderStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PurchaseOrderResponse {
    private String id;
    private String code;
    
    private String supplierId;
    private String supplierName;
    private String supplierCode;

    private String storeId;
    private String storeName;
    private String storeCode;

    private PurchaseOrderStatus status;
    private LocalDate orderDate;
    private LocalDate expectedDeliveryDate;
    private LocalDateTime receivedAt;

    private BigDecimal subtotalAmount;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private BigDecimal shippingFee;
    private BigDecimal finalAmount;

    private Integer paymentTermDays;
    private String note;

    private List<PurchaseOrderItemResponse> items;

    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
}
