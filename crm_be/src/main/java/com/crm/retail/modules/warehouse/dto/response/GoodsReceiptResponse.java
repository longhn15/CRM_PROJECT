package com.crm.retail.modules.warehouse.dto.response;

import com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsReceiptResponse {
    private String id;
    private String code;
    private String purchaseOrderId;
    private String storeId;
    private GoodsReceiptStatus status;
    private LocalDateTime receivedAt;
    private String receivedBy;
    private String note;
    private List<GoodsReceiptItemResponse> items;
}
