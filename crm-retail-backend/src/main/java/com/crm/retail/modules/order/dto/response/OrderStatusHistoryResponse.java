package com.crm.retail.modules.order.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class OrderStatusHistoryResponse {
    private Long id;
    private String fromStatus;
    private String toStatus;
    private String changedByName;
    private String reason;
    private LocalDateTime changedAt;
}
