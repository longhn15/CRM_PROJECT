package com.crm.retail.modules.dashboard.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class RevenueDataResponse {
    private String date;
    private BigDecimal revenue;
    private long orderCount;
}
