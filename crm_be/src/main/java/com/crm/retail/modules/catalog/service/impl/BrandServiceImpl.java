package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.CreateBrandRequest;
import com.crm.retail.modules.catalog.dto.request.BrandSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateBrandRequest;
import com.crm.retail.modules.catalog.dto.response.BrandResponse;
import com.crm.retail.modules.catalog.entity.Brand;
import com.crm.retail.modules.catalog.mapper.BrandMapper;
import com.crm.retail.modules.catalog.repository.BrandRepository;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.service.BrandService;
import com.crm.retail.modules.catalog.specification.BrandSpecification;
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
public class BrandServiceImpl implements BrandService {

    private final BrandRepository brandRepository;
    private final BrandMapper brandMapper;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public BrandResponse createBrand(CreateBrandRequest request) {
        if (brandRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.BRAND_CODE_DUPLICATED);
        }

        Brand brand = brandMapper.toEntity(request);
        brand.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        brand = brandRepository.saveAndFlush(brand);
        return brandMapper.toResponse(brand);
    }

    @Override
    @Transactional
    public BrandResponse updateBrand(String id, UpdateBrandRequest request) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BRAND_NOT_FOUND));

        if (brand.getDeletedAt() != null) {
            throw new AppException(ErrorCode.BRAND_ALREADY_DELETED);
        }

        brandMapper.updateBrand(brand, request);
        brand.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        brand = brandRepository.saveAndFlush(brand);
        return brandMapper.toResponse(brand);
    }

    @Override
    @Transactional(readOnly = true)
    public BrandResponse getBrandById(String id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BRAND_NOT_FOUND));

        if (brand.getDeletedAt() != null) {
            throw new AppException(ErrorCode.BRAND_ALREADY_DELETED);
        }

        return brandMapper.toResponse(brand);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAllByDeletedAtIsNull().stream()
                .map(brandMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BrandResponse> searchBrands(BrandSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Brand> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(BrandSpecification.hasCode(request.getKeyword()))
                    .or(BrandSpecification.hasName(request.getKeyword())));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(BrandSpecification.isNotDeleted());
            if (request.getStatus() != null) {
                spec = spec.and(BrandSpecification.hasStatus(request.getStatus()));
            }
        } else {
            spec = spec.and(BrandSpecification.isDeleted());
        }

        return brandRepository.findAll(spec, pageable)
                .map(brandMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteBrand(String id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BRAND_NOT_FOUND));

        if (brand.getDeletedAt() != null) {
            throw new AppException(ErrorCode.BRAND_ALREADY_DELETED);
        }

        if (productRepository.existsByBrandIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.BRAND_HAS_PRODUCTS);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        brand.setCode(prefix + brand.getCode());
        brand.setName(prefix + brand.getName());
        brand.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        brand.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        brand.setDeletedBy(currentUserId);
        brand.setUpdatedBy(currentUserId);

        brandRepository.save(brand);
    }

    @Override
    @Transactional
    public BrandResponse restoreBrand(String id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BRAND_NOT_FOUND));

        if (brand.getDeletedAt() == null) {
            throw new AppException(ErrorCode.BRAND_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(brand.getCode());
        String originalName = StringUtil.removeDeletedPrefix(brand.getName());

        if (brandRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.BRAND_CODE_DUPLICATED);
        }

        brand.setCode(originalCode);
        brand.setName(originalName);
        brand.setDeletedAt(null);
        brand.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        brand.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        brand.setUpdatedBy(currentUserId);

        brand = brandRepository.save(brand);
        return brandMapper.toResponse(brand);
    }
}
