package com.crm.retail.modules.user.service;

import com.crm.retail.modules.user.dto.request.StaffSearchRequest;
import com.crm.retail.modules.user.dto.request.UpdateStaffRequest;
import com.crm.retail.modules.user.dto.response.StaffResponse;
import org.springframework.data.domain.Page;

public interface StaffService {
    Page<StaffResponse> searchStaffs(StaffSearchRequest request);
    StaffResponse updateStaff(String id, UpdateStaffRequest request);
}
