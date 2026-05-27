package com.crm.retail.modules.store.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.store.dto.request.CreateAssignmentRequest;
import com.crm.retail.modules.store.dto.request.UpdateAssignmentRequest;
import com.crm.retail.modules.store.dto.response.AssignmentResponse;
import com.crm.retail.modules.store.service.StaffStoreAssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.crm.retail.modules.store.dto.request.AssignmentSearchRequest;
import org.springframework.data.domain.Page;

@RestController
@RequestMapping("/api/v1/stores")
@RequiredArgsConstructor
public class StaffStoreAssignmentController {

    private final StaffStoreAssignmentService staffStoreAssignmentService;

    @PostMapping("/assignments")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<AssignmentResponse> createAssignment(@Valid @RequestBody CreateAssignmentRequest request) {
        AssignmentResponse response = staffStoreAssignmentService.createAssignment(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Phân công nhân sự thành công");
    }

    @PutMapping("/assignments/{id}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<AssignmentResponse> updateAssignment(@PathVariable String id, @Valid @RequestBody UpdateAssignmentRequest request) {
        AssignmentResponse response = staffStoreAssignmentService.updateAssignment(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật phân công nhân sự thành công");
    }

    @DeleteMapping("/assignments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<Void> deleteAssignment(@PathVariable String id) {
        staffStoreAssignmentService.deleteAssignment(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Hủy phân công nhân sự thành công");
    }

    @GetMapping("/{storeId}/assignments")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<List<AssignmentResponse>> getAssignmentsByStoreId(@PathVariable String storeId) {
        List<AssignmentResponse> response = staffStoreAssignmentService.getAssignmentsByStoreId(storeId);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping("/assignments/staffs/{staffId}")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<List<AssignmentResponse>> getAssignmentsByStaffId(@PathVariable String staffId) {
        List<AssignmentResponse> response = staffStoreAssignmentService.getAssignmentsByStaffId(staffId);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<Page<AssignmentResponse>> searchAssignments(AssignmentSearchRequest request) {
        Page<AssignmentResponse> response = staffStoreAssignmentService.searchAssignments(request);
        return ApiSuccessResponse.of(response);
    }
}
