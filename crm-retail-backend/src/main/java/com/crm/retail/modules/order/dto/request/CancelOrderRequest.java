package com.crm.retail.modules.order.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CancelOrderRequest {
    private String reason;
}
