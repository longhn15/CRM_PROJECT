package com.crm.retail.modules.dashboard.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class DashboardSummaryResponse {
    private long totalCustomers;
    private long totalActiveProducts;
    private long totalOrders;
    private long todayOrders;
    private BigDecimal todayRevenue;
}
