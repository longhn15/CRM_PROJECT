package com.crm.retail.modules.dashboard.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.dashboard.dto.DashboardSummaryResponse;
import com.crm.retail.modules.dashboard.dto.RevenueDataResponse;
import com.crm.retail.modules.dashboard.dto.TopProductResponse;
import com.crm.retail.modules.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @PreAuthorize("hasAuthority('DASHBOARD:READ')")
    public ApiSuccessResponse<DashboardSummaryResponse> getSummary() {
        return ApiSuccessResponse.of(dashboardService.getSummary());
    }

    @GetMapping("/revenue")
    @PreAuthorize("hasAuthority('DASHBOARD:READ')")
    public ApiSuccessResponse<List<RevenueDataResponse>> getRevenue(@RequestParam(defaultValue = "7") int days) {
        return ApiSuccessResponse.of(dashboardService.getRevenueLastDays(days));
    }

    @GetMapping("/top-products")
    @PreAuthorize("hasAuthority('DASHBOARD:READ')")
    public ApiSuccessResponse<List<TopProductResponse>> getTopProducts(@RequestParam(defaultValue = "5") int limit) {
        return ApiSuccessResponse.of(dashboardService.getTopProducts(limit));
    }
}