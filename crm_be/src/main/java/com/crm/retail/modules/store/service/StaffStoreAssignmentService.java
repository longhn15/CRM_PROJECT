package com.crm.retail.modules.store.service;

import com.crm.retail.modules.store.dto.request.AssignmentSearchRequest;
import com.crm.retail.modules.store.dto.request.CreateAssignmentRequest;
import com.crm.retail.modules.store.dto.request.UpdateAssignmentRequest;
import com.crm.retail.modules.store.dto.response.AssignmentResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface StaffStoreAssignmentService {
    
    AssignmentResponse createAssignment(CreateAssignmentRequest request);
    
    AssignmentResponse updateAssignment(String id, UpdateAssignmentRequest request);
    
    void deleteAssignment(String id);
    
    List<AssignmentResponse> getAssignmentsByStoreId(String storeId);
    
    List<AssignmentResponse> getAssignmentsByStaffId(String staffId);

    Page<AssignmentResponse> searchAssignments(AssignmentSearchRequest request);
}
