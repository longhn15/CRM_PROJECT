package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.iam.dto.request.CreateModuleRequest;
import com.crm.retail.modules.iam.dto.request.ModuleSearchRequest;
import com.crm.retail.modules.iam.dto.request.UpdateModuleRequest;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.response.ModuleResponse;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.mapper.ModuleMapper;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;
import com.crm.retail.modules.iam.service.ModuleService;
import com.crm.retail.modules.iam.specification.ModuleSpecification;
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

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import com.crm.retail.common.util.SecurityUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class ModuleServiceImpl implements ModuleService {

    private final ModuleRepository moduleRepository;
    private final ResourceRepository resourceRepository;
    private final ModuleMapper moduleMapper;

    @Override
    @Transactional
    public ModuleResponse createModule(CreateModuleRequest request) {
        if (moduleRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.MODULE_CODE_DUPLICATED);
        }

        Module module = moduleMapper.toEntity(request);
        module.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        module = moduleRepository.saveAndFlush(module);
        return moduleMapper.toResponse(module);
    }

    @Override
    @Transactional
    public ModuleResponse updateModule(String id, UpdateModuleRequest request) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() != null) {
            throw new AppException(ErrorCode.MODULE_ALREADY_DELETED);
        }

        moduleMapper.updateModule(module, request);
        module.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        module = moduleRepository.saveAndFlush(module);
        return moduleMapper.toResponse(module);
    }

    @Override
    @Transactional(readOnly = true)
    public ModuleResponse getModuleById(String id) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() != null) {
            throw new AppException(ErrorCode.MODULE_ALREADY_DELETED);
        }

        return moduleMapper.toResponse(module);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<ModuleResponse> getAllModules() {
        return moduleRepository.findAllByDeletedAtIsNull().stream()
                .map(moduleMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ModuleResponse> searchModules(ModuleSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Module> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(ModuleSpecification.hasCode(request.getKeyword()))
                    .or(ModuleSpecification.hasName(request.getKeyword())));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(ModuleSpecification.isNotDeleted());
        } else {
            spec = spec.and(ModuleSpecification.isDeleted());
        }

        return moduleRepository.findAll(spec, pageable)
                .map(moduleMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteModule(String id) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() != null) {
            throw new AppException(ErrorCode.MODULE_ALREADY_DELETED);
        }

        if (resourceRepository.existsByModuleIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.MODULE_HAS_RESOURCE);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        module.setCode(prefix + module.getCode());
        module.setName(prefix + module.getName());
        module.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        module.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        module.setDeletedBy(currentUserId);
        module.setUpdatedBy(currentUserId);

        moduleRepository.save(module);
    }

    @Override
    @Transactional
    public ModuleResponse restoreModule(String id) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() == null) {
            throw new AppException(ErrorCode.MODULE_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(module.getCode());
        String originalName = StringUtil.removeDeletedPrefix(module.getName());

        if (moduleRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.MODULE_CODE_DUPLICATED);
        }

        module.setCode(originalCode);
        module.setName(originalName);
        module.setDeletedAt(null);
        module.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        module.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        module.setUpdatedBy(currentUserId);

        module = moduleRepository.save(module);
        return moduleMapper.toResponse(module);
    }

    @Override
    @Transactional(readOnly = true)
    public CountsResponse getModuleCounts() {
        long activeCount = moduleRepository.countByDeletedAtIsNull();
        long deletedCount = moduleRepository.countByDeletedAtIsNotNull();
        return CountsResponse.builder()
                .total(activeCount + deletedCount)
                .active(activeCount)
                .deleted(deletedCount)
                .build();
    }
}
