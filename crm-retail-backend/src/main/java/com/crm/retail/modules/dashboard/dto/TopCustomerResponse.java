package com.crm.retail.modules.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class TopCustomerResponse {
    private Long customerId;
    private String customerName;
    private String customerCode;
    private Long totalOrders;
    private BigDecimal totalSpent;
}
