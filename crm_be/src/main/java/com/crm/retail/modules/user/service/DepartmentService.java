package com.crm.retail.modules.user.service;

import com.crm.retail.modules.user.dto.request.CreateDepartmentRequest;
import com.crm.retail.modules.user.dto.request.DepartmentSearchRequest;
import com.crm.retail.modules.user.dto.request.UpdateDepartmentRequest;
import com.crm.retail.modules.user.dto.response.DepartmentResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface DepartmentService {
    DepartmentResponse createDepartment(CreateDepartmentRequest request);
    DepartmentResponse updateDepartment(String id, UpdateDepartmentRequest request);
    DepartmentResponse getDepartmentById(String id);
    List<DepartmentResponse> getAllDepartments();
    Page<DepartmentResponse> searchDepartments(DepartmentSearchRequest request);
    void softDeleteDepartment(String id);
    DepartmentResponse restoreDepartment(String id);
}
