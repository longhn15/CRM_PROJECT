package com.crm.retail.modules.user.mapper;

import com.crm.retail.modules.user.constant.DepartmentStatus;
import com.crm.retail.modules.user.dto.request.CreateDepartmentRequest;
import com.crm.retail.modules.user.dto.response.DepartmentResponse;
import com.crm.retail.modules.user.entity.Department;
import org.springframework.stereotype.Component;

@Component
public class DepartmentMapper {

    public Department toEntity(CreateDepartmentRequest request) {
        if (request == null) return null;
        return Department.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .status(DepartmentStatus.ACTIVE)
                .build();
    }

    public DepartmentResponse toResponse(Department department) {
        if (department == null) return null;
        return DepartmentResponse.builder()
                .id(department.getId())
                .code(department.getCode())
                .name(department.getName())
                .description(department.getDescription())
                .status(department.getStatus())
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
}
