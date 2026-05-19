package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.CreateCategoryRequest;
import com.crm.retail.modules.catalog.dto.request.CategorySearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateCategoryRequest;
import com.crm.retail.modules.catalog.dto.response.CountsResponse;
import com.crm.retail.modules.catalog.dto.response.CategoryResponse;
import com.crm.retail.modules.catalog.entity.Category;
import com.crm.retail.modules.catalog.mapper.CategoryMapper;
import com.crm.retail.modules.catalog.repository.CategoryRepository;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.service.CategoryService;
import com.crm.retail.modules.catalog.specification.CategorySpecification;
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

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public CategoryResponse createCategory(CreateCategoryRequest request) {
        if (categoryRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.CATEGORY_CODE_DUPLICATED);
        }

        if (StringUtils.hasText(request.getParentId())) {
            categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));
        }

        Category category = categoryMapper.toEntity(request);
        category.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        category = categoryRepository.saveAndFlush(category);
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(String id, UpdateCategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        if (category.getDeletedAt() != null) {
            throw new AppException(ErrorCode.CATEGORY_ALREADY_DELETED);
        }

        if (StringUtils.hasText(request.getParentId())) {
            if (id.equals(request.getParentId())) {
                throw new AppException(ErrorCode.VALIDATION_FAILED); // Cannot be parent of itself
            }
            categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));
        }

        categoryMapper.updateCategory(category, request);
        category.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        category = categoryRepository.saveAndFlush(category);
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(String id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        if (category.getDeletedAt() != null) {
            throw new AppException(ErrorCode.CATEGORY_ALREADY_DELETED);
        }

        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAllByDeletedAtIsNull().stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<CategoryResponse> getActiveCategories() {
        return categoryRepository.findAllByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.CategoryStatus.ACTIVE).stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<CategoryResponse> getParentCategories() {
        return categoryRepository.findAllParentCategories().stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CategoryResponse> searchCategories(CategorySearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Category> spec = Specification.where(CategorySpecification.fetchParent());

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(CategorySpecification.hasCode(request.getKeyword()))
                    .or(CategorySpecification.hasName(request.getKeyword())));
        }

        if (StringUtils.hasText(request.getParentId())) {
            spec = spec.and(CategorySpecification.hasParentId(request.getParentId()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(CategorySpecification.isNotDeleted());
            // Apply status filter only when not viewing deleted items
            if (request.getStatus() != null) {
                spec = spec.and(CategorySpecification.hasStatus(request.getStatus()));
            }
        } else {
            spec = spec.and(CategorySpecification.isDeleted());
        }

        return categoryRepository.findAll(spec, pageable)
                .map(categoryMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteCategory(String id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        if (category.getDeletedAt() != null) {
            throw new AppException(ErrorCode.CATEGORY_ALREADY_DELETED);
        }

        if (categoryRepository.existsByParentIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.CATEGORY_HAS_CHILDREN);
        }

        if (productRepository.existsByCategoryIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.CATEGORY_HAS_PRODUCTS);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        category.setCode(prefix + category.getCode());
        category.setName(prefix + category.getName());
        category.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        category.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        category.setDeletedBy(currentUserId);
        category.setUpdatedBy(currentUserId);

        categoryRepository.save(category);
    }

    @Override
    @Transactional
    public CategoryResponse restoreCategory(String id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        if (category.getDeletedAt() == null) {
            throw new AppException(ErrorCode.CATEGORY_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(category.getCode());
        String originalName = StringUtil.removeDeletedPrefix(category.getName());

        if (categoryRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.CATEGORY_CODE_DUPLICATED);
        }

        category.setCode(originalCode);
        category.setName(originalName);
        category.setDeletedAt(null);
        category.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        category.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        category.setUpdatedBy(currentUserId);

        category = categoryRepository.save(category);
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public CountsResponse getCategoryCounts() {
        long activeCount = categoryRepository.countByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.CategoryStatus.ACTIVE);
        long inactiveCount = categoryRepository.countByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.CategoryStatus.INACTIVE);
        long deletedCount = categoryRepository.countByDeletedAtIsNotNull();
        return CountsResponse.builder()
                .total(activeCount + inactiveCount)
                .active(activeCount)
                .deleted(deletedCount)
                .build();
    }
}
