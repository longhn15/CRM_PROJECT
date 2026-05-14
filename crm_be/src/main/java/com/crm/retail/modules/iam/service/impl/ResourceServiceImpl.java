package com.crm.retail.modules.iam.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.iam.dto.request.CreateResourceRequest;
import com.crm.retail.modules.iam.dto.request.ResourceSearchRequest;
import com.crm.retail.modules.iam.dto.request.UpdateResourceRequest;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.dto.response.ResourceResponse;
import com.crm.retail.modules.iam.entity.Module;
import com.crm.retail.modules.iam.entity.Resource;
import com.crm.retail.modules.iam.mapper.ResourceMapper;
import com.crm.retail.modules.iam.repository.PermissionRepository;
import com.crm.retail.modules.iam.repository.ResourceRepository;
import com.crm.retail.modules.iam.repository.ModuleRepository;
import com.crm.retail.modules.iam.service.ResourceService;
import com.crm.retail.modules.iam.specification.ResourceSpecification;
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
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResourceServiceImpl implements ResourceService {

    private final ResourceRepository resourceRepository;
    private final ModuleRepository moduleRepository;
    private final PermissionRepository permissionRepository;
    private final ResourceMapper resourceMapper;

    @Override
    @Transactional
    public ResourceResponse createResource(CreateResourceRequest request) {
        if (resourceRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.RESOURCE_CODE_DUPLICATED);
        }

        Module module = moduleRepository.findById(request.getModuleId())
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() != null) {
            throw new AppException(ErrorCode.MODULE_ALREADY_DELETED);
        }

        Resource resource = resourceMapper.toEntity(request);
        resource.setModule(module);
        resource.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        resource.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));

        resource = resourceRepository.saveAndFlush(resource);
        return resourceMapper.toResponse(resource);
    }

    @Override
    @Transactional
    public ResourceResponse updateResource(String id, UpdateResourceRequest request) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (resource.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_ALREADY_DELETED);
        }

        Module module = moduleRepository.findById(request.getModuleId())
                .orElseThrow(() -> new AppException(ErrorCode.MODULE_NOT_FOUND));

        if (module.getDeletedAt() != null) {
            throw new AppException(ErrorCode.MODULE_ALREADY_DELETED);
        }

        resourceMapper.updateResource(resource, request);
        resource.setModule(module);
        resource.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));

        resource = resourceRepository.saveAndFlush(resource);
        return resourceMapper.toResponse(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public ResourceResponse getResourceById(String id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (resource.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_ALREADY_DELETED);
        }

        return resourceMapper.toResponse(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResourceResponse> getAllResources() {
        return resourceRepository.findAllByDeletedAtIsNull().stream()
                .map(resourceMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResourceResponse> getResourcesByModule(String moduleId) {
        if (!moduleRepository.existsById(moduleId)) {
            throw new AppException(ErrorCode.MODULE_NOT_FOUND);
        }
        return resourceRepository.findByModuleIdAndDeletedAtIsNull(moduleId).stream()
                .map(resourceMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ResourceResponse> searchResources(ResourceSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Resource> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(ResourceSpecification.hasCode(request.getKeyword()))
                    .or(ResourceSpecification.hasName(request.getKeyword())));
        }

        if (StringUtils.hasText(request.getModuleId())) {
            spec = spec.and(ResourceSpecification.hasModuleId(request.getModuleId()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(ResourceSpecification.isNotDeleted());
        } else {
            spec = spec.and(ResourceSpecification.isDeleted());
        }

        return resourceRepository.findAll(spec, pageable)
                .map(resourceMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteResource(String id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (resource.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_ALREADY_DELETED);
        }

        if (permissionRepository.existsByResourceIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.RESOURCE_HAS_PERMISSION);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        resource.setCode(prefix + resource.getCode());
        resource.setName(prefix + resource.getName());
        resource.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        resource.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        resource.setDeletedBy(currentUserId);
        resource.setUpdatedBy(currentUserId);

        resourceRepository.save(resource);
    }

    @Override
    @Transactional
    public ResourceResponse restoreResource(String id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (resource.getDeletedAt() == null) {
            throw new AppException(ErrorCode.RESOURCE_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(resource.getCode());
        String originalName = StringUtil.removeDeletedPrefix(resource.getName());

        if (resourceRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.RESOURCE_CODE_DUPLICATED);
        }

        resource.setCode(originalCode);
        resource.setName(originalName);
        resource.setDeletedAt(null);
        resource.setDeletedBy(null);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        resource.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        resource.setUpdatedBy(currentUserId);

        resource = resourceRepository.save(resource);
        return resourceMapper.toResponse(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public CountsResponse getResourceCounts() {
        long activeCount = resourceRepository.countByDeletedAtIsNull();
        long deletedCount = resourceRepository.countByDeletedAtIsNotNull();
        return CountsResponse.builder()
                .total(activeCount + deletedCount)
                .active(activeCount)
                .deleted(deletedCount)
                .build();
    }
}
