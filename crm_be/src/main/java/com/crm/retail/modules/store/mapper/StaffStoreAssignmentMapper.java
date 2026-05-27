package com.crm.retail.modules.store.mapper;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import com.crm.retail.modules.store.dto.request.CreateAssignmentRequest;
import com.crm.retail.modules.store.dto.response.AssignmentResponse;
import com.crm.retail.modules.store.entity.StaffStoreAssignment;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.user.entity.StaffProfile;
import org.springframework.stereotype.Component;

@Component
public class StaffStoreAssignmentMapper {

    public StaffStoreAssignment toEntity(CreateAssignmentRequest request, Store store, StaffProfile staff) {
        if (request == null) return null;
        return StaffStoreAssignment.builder()
                .store(store)
                .staff(staff)
                .joinedAt(request.getJoinedAt())
                .leftAt(request.getLeftAt())
                .status(request.getStatus() != null ? request.getStatus() : AssignmentStatus.ACTIVE)
                .build();
    }

    public AssignmentResponse toResponse(StaffStoreAssignment assignment) {
        if (assignment == null) return null;
        
        AssignmentResponse.AssignmentResponseBuilder builder = AssignmentResponse.builder()
                .id(assignment.getId())
                .joinedAt(assignment.getJoinedAt())
                .leftAt(assignment.getLeftAt())
                .status(assignment.getStatus())
                .createdAt(assignment.getCreatedAt())
                .createdBy(assignment.getCreatedBy())
                .updatedAt(assignment.getUpdatedAt())
                .updatedBy(assignment.getUpdatedBy());

        if (assignment.getStore() != null) {
            builder.storeId(assignment.getStore().getId())
                   .storeCode(assignment.getStore().getCode())
                   .storeName(assignment.getStore().getName());
        }

        if (assignment.getStaff() != null) {
            builder.staffId(assignment.getStaff().getId())
                   .staffName(assignment.getStaff().getFullName())
                   .employeeCode(assignment.getStaff().getEmployeeCode())
                   .position(assignment.getStaff().getPosition());
        }

        return builder.build();
    }
}
