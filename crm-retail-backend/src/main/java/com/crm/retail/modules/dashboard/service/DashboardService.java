package com.crm.retail.modules.dashboard.service;

import com.crm.retail.modules.dashboard.dto.*;

import java.time.LocalDate;
import java.util.List;

public interface DashboardService {
    DashboardSummaryResponse getSummary();
    List<RevenueDataResponse> getRevenue(LocalDate from, LocalDate to);
    List<TopProductResponse> getTopProducts();
    List<TopCustomerResponse> getTopCustomers();
}
