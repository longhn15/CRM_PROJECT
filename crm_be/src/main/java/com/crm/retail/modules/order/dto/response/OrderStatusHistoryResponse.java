package com.crm.retail.modules.order.dto.response;

import com.crm.retail.modules.order.constant.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderStatusHistoryResponse {

    private String id;
    private OrderStatus status;
    private String note;
    private LocalDateTime createdAt;
    private String createdBy;
}