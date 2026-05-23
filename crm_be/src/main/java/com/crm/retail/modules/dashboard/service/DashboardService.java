package com.crm.retail.modules.dashboard.service;

import com.crm.retail.modules.dashboard.dto.DashboardSummaryResponse;
import com.crm.retail.modules.dashboard.dto.RevenueDataResponse;
import com.crm.retail.modules.dashboard.dto.TopProductResponse;

import java.util.List;

public interface DashboardService {
    DashboardSummaryResponse getSummary();

    List<RevenueDataResponse> getRevenueLastDays(int days);

    List<TopProductResponse> getTopProducts(int limit);
}