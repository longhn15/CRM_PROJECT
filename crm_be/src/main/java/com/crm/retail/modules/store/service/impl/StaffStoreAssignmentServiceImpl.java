package com.crm.retail.modules.store.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.store.constant.AssignmentStatus;
import com.crm.retail.modules.store.dto.request.CreateAssignmentRequest;
import com.crm.retail.modules.store.dto.request.UpdateAssignmentRequest;
import com.crm.retail.modules.store.dto.response.AssignmentResponse;
import com.crm.retail.modules.store.entity.StaffStoreAssignment;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.mapper.StaffStoreAssignmentMapper;
import com.crm.retail.modules.store.repository.StaffStoreAssignmentRepository;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.store.service.StaffStoreAssignmentService;
import com.crm.retail.modules.user.entity.StaffProfile;
import com.crm.retail.modules.user.repository.StaffProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import com.crm.retail.modules.store.dto.request.AssignmentSearchRequest;
import com.crm.retail.modules.store.specification.StaffStoreAssignmentSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

@Service
@RequiredArgsConstructor
public class StaffStoreAssignmentServiceImpl implements StaffStoreAssignmentService {

    private final StaffStoreAssignmentRepository staffStoreAssignmentRepository;
    private final StoreRepository storeRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final StaffStoreAssignmentMapper staffStoreAssignmentMapper;

    @Override
    @Transactional
    public AssignmentResponse createAssignment(CreateAssignmentRequest request) {
        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        StaffProfile staff = staffProfileRepository.findById(request.getStaffId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        if (staffStoreAssignmentRepository.existsByStoreIdAndStaffId(request.getStoreId(), request.getStaffId())) {
            throw new AppException(ErrorCode.STORE_ASSIGNMENT_DUPLICATED);
        }

        AssignmentStatus status = request.getStatus() != null ? request.getStatus() : AssignmentStatus.ACTIVE;
        if (status == AssignmentStatus.ACTIVE) {
            if (staffStoreAssignmentRepository.existsByStaffIdAndStatus(request.getStaffId(), AssignmentStatus.ACTIVE)) {
                throw new AppException(ErrorCode.STAFF_ALREADY_ACTIVE_ELSEWHERE);
            }
        }

        StaffStoreAssignment assignment = staffStoreAssignmentMapper.toEntity(request, store, staff);
        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        assignment.setCreatedBy(currentUser);
        assignment.setUpdatedBy(currentUser);

        StaffStoreAssignment saved = staffStoreAssignmentRepository.save(assignment);
        return staffStoreAssignmentMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public AssignmentResponse updateAssignment(String id, UpdateAssignmentRequest request) {
        StaffStoreAssignment assignment = staffStoreAssignmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_ASSIGNMENT_NOT_FOUND));

        AssignmentStatus newStatus = request.getStatus() != null ? request.getStatus() : assignment.getStatus();
        if (newStatus == AssignmentStatus.ACTIVE && assignment.getStatus() != AssignmentStatus.ACTIVE) {
            if (staffStoreAssignmentRepository.existsByStaffIdAndStatus(assignment.getStaff().getId(), AssignmentStatus.ACTIVE)) {
                throw new AppException(ErrorCode.STAFF_ALREADY_ACTIVE_ELSEWHERE);
            }
        }

        assignment.setJoinedAt(request.getJoinedAt());
        assignment.setLeftAt(request.getLeftAt());
        assignment.setStatus(newStatus);
        assignment.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        StaffStoreAssignment saved = staffStoreAssignmentRepository.save(assignment);
        return staffStoreAssignmentMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteAssignment(String id) {
        StaffStoreAssignment assignment = staffStoreAssignmentRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_ASSIGNMENT_NOT_FOUND));
        staffStoreAssignmentRepository.delete(assignment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentsByStoreId(String storeId) {
        if (!storeRepository.existsById(storeId)) {
            throw new AppException(ErrorCode.STORE_NOT_FOUND);
        }
        return staffStoreAssignmentRepository.findByStoreId(storeId).stream()
                .map(staffStoreAssignmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentsByStaffId(String staffId) {
        if (!staffProfileRepository.existsById(staffId)) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }
        return staffStoreAssignmentRepository.findByStaffId(staffId).stream()
                .map(staffStoreAssignmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AssignmentResponse> searchAssignments(AssignmentSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Specification<StaffStoreAssignment> spec = Specification.where(StaffStoreAssignmentSpecification.withAssociations())
                .and(StaffStoreAssignmentSpecification.hasStoreId(request.getStoreId()))
                .and(StaffStoreAssignmentSpecification.hasStaffId(request.getStaffId()))
                .and(StaffStoreAssignmentSpecification.hasStatus(request.getStatus()))
                .and(StaffStoreAssignmentSpecification.hasKeyword(request.getKeyword()));

        return staffStoreAssignmentRepository.findAll(spec, pageable)
                .map(staffStoreAssignmentMapper::toResponse);
    }
}
