package com.crm.retail.modules.user.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.user.dto.request.CreateDepartmentRequest;
import com.crm.retail.modules.user.dto.request.UpdateDepartmentRequest;
import com.crm.retail.modules.user.dto.response.DepartmentResponse;
import com.crm.retail.modules.user.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    @PostMapping
    @PreAuthorize("hasAuthority('DEPARTMENT:CREATE')")
    public ApiSuccessResponse<DepartmentResponse> createDepartment(@Valid @RequestBody CreateDepartmentRequest request) {
        DepartmentResponse response = departmentService.createDepartment(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo phòng ban thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('DEPARTMENT:UPDATE')")
    public ApiSuccessResponse<DepartmentResponse> updateDepartment(@PathVariable String id, @Valid @RequestBody UpdateDepartmentRequest request) {
        DepartmentResponse response = departmentService.updateDepartment(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật phòng ban thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('DEPARTMENT:READ')")
    public ApiSuccessResponse<DepartmentResponse> getDepartmentById(@PathVariable String id) {
        return ApiSuccessResponse.of(departmentService.getDepartmentById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('DEPARTMENT:READ')")
    public ApiSuccessResponse<org.springframework.data.domain.Page<DepartmentResponse>> searchDepartments(com.crm.retail.modules.user.dto.request.DepartmentSearchRequest request) {
        return ApiSuccessResponse.of(departmentService.searchDepartments(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('DEPARTMENT:READ')")
    public ApiSuccessResponse<List<DepartmentResponse>> getAllDepartments() {
        return ApiSuccessResponse.of(departmentService.getAllDepartments());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('DEPARTMENT:DELETE')")
    public ApiSuccessResponse<Void> deleteDepartment(@PathVariable String id) {
        departmentService.softDeleteDepartment(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa phòng ban thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('DEPARTMENT:RESTORE')")
    public ApiSuccessResponse<DepartmentResponse> restoreDepartment(@PathVariable String id) {
        DepartmentResponse response = departmentService.restoreDepartment(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục phòng ban thành công");
    }
}
