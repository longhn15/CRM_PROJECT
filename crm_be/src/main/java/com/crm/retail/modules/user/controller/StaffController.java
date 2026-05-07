package com.crm.retail.modules.user.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.user.dto.request.StaffSearchRequest;
import com.crm.retail.modules.user.dto.request.UpdateStaffRequest;
import com.crm.retail.modules.user.dto.response.StaffResponse;
import com.crm.retail.modules.user.service.StaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/staffs")
@RequiredArgsConstructor
public class StaffController {

    private final StaffService staffService;

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('USER:READ')")
    public ApiSuccessResponse<Page<StaffResponse>> searchStaffs(StaffSearchRequest request) {
        return ApiSuccessResponse.of(staffService.searchStaffs(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('USER:UPDATE')")
    public ApiSuccessResponse<StaffResponse> updateStaff(@PathVariable String id, @Valid @RequestBody UpdateStaffRequest request) {
        return ApiSuccessResponse.of(staffService.updateStaff(id, request));
    }
}
