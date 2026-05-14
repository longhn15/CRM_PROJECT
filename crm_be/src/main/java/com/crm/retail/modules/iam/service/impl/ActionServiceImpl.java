package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;
import com.crm.retail.modules.iam.entity.Action;
import com.crm.retail.modules.iam.mapper.ActionMapper;
import com.crm.retail.modules.iam.repository.ActionRepository;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.service.ActionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.request.ActionSearchRequest;
import com.crm.retail.modules.iam.specification.ActionSpecification;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActionServiceImpl implements ActionService {

    private final ActionRepository actionRepository;
    private final PermissionRepository permissionRepository;
    private final ActionMapper actionMapper;

    @Override
    @Transactional
    public ActionResponse createAction(CreateActionRequest request) {
        if (actionRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.ACTION_CODE_DUPLICATED);
        }

        Action action = actionMapper.toEntity(request);
        action.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        action.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        action = actionRepository.saveAndFlush(action);
        return actionMapper.toResponse(action);
    }

    @Override
    @Transactional
    public ActionResponse updateAction(String id, UpdateActionRequest request) {
        Action action = actionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));

        if (action.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACTION_ALREADY_DELETED);
        }

        actionMapper.updateAction(action, request);
        action.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        action = actionRepository.saveAndFlush(action);
        return actionMapper.toResponse(action);
    }

    @Override
    @Transactional(readOnly = true)
    public ActionResponse getActionById(String id) {
        Action action = actionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));

        if (action.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACTION_ALREADY_DELETED);
        }

        return actionMapper.toResponse(action);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ActionResponse> getAllActions() {
        return actionRepository.findAllByDeletedAtIsNull().stream()
                .map(actionMapper::toResponse)
                .toList();
    }
    @Override
    @Transactional(readOnly = true)
    public Page<ActionResponse> searchActions(ActionSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Action> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(ActionSpecification.hasCode(request.getKeyword())
                    .or(ActionSpecification.hasName(request.getKeyword())));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(ActionSpecification.isNotDeleted());
        } else {
            spec = spec.and(ActionSpecification.isDeleted());
        }

        return actionRepository.findAll(spec, pageable)
                .map(actionMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteAction(String id) {
        Action action = actionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));

        if (action.getDeletedAt() != null) {
            throw new AppException(ErrorCode.ACTION_ALREADY_DELETED);
        }

        if (permissionRepository.existsByActionIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.ACTION_HAS_PERMISSION);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        action.setCode(prefix + action.getCode());
        action.setName(prefix + action.getName());
        action.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        action.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        action.setDeletedBy(currentUserId);
        action.setUpdatedBy(currentUserId);

        actionRepository.save(action);
    }

    @Override
    @Transactional
    public ActionResponse restoreAction(String id) {
        Action action = actionRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ACTION_NOT_FOUND));

        if (action.getDeletedAt() == null) {
            throw new AppException(ErrorCode.ACTION_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(action.getCode());
        String originalName = StringUtil.removeDeletedPrefix(action.getName());

        if (actionRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.ACTION_CODE_DUPLICATED);
        }

        action.setCode(originalCode);
        action.setName(originalName);
        action.setDeletedAt(null);
        action.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        action.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        action.setUpdatedBy(currentUserId);

        action = actionRepository.save(action);
        return actionMapper.toResponse(action);
    }

    @Override
    @Transactional(readOnly = true)
    public CountsResponse getActionCounts() {
        long activeCount = actionRepository.countByDeletedAtIsNull();
        long deletedCount = actionRepository.countByDeletedAtIsNotNull();
        return CountsResponse.builder()
                .total(activeCount + deletedCount)
                .active(activeCount)
                .deleted(deletedCount)
                .build();
    }
}
