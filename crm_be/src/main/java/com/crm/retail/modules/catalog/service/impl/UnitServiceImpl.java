package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.CreateUnitRequest;
import com.crm.retail.modules.catalog.dto.request.UnitSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateUnitRequest;
import com.crm.retail.modules.catalog.dto.response.UnitResponse;
import com.crm.retail.modules.catalog.entity.Unit;
import com.crm.retail.modules.catalog.mapper.UnitMapper;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.repository.UnitRepository;
import com.crm.retail.modules.catalog.service.UnitService;
import com.crm.retail.modules.catalog.specification.UnitSpecification;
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
public class UnitServiceImpl implements UnitService {

    private final UnitRepository unitRepository;
    private final UnitMapper unitMapper;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public UnitResponse createUnit(CreateUnitRequest request) {
        if (unitRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.UNIT_CODE_DUPLICATED);
        }

        Unit unit = unitMapper.toEntity(request);
        unit.setCreatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        unit = unitRepository.saveAndFlush(unit);
        return unitMapper.toResponse(unit);
    }

    @Override
    @Transactional
    public UnitResponse updateUnit(String id, UpdateUnitRequest request) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UNIT_NOT_FOUND));

        if (unit.getDeletedAt() != null) {
            throw new AppException(ErrorCode.UNIT_ALREADY_DELETED);
        }

        unitMapper.updateUnit(unit, request);
        unit.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));
        
        unit = unitRepository.saveAndFlush(unit);
        return unitMapper.toResponse(unit);
    }

    @Override
    @Transactional(readOnly = true)
    public UnitResponse getUnitById(String id) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UNIT_NOT_FOUND));

        if (unit.getDeletedAt() != null) {
            throw new AppException(ErrorCode.UNIT_ALREADY_DELETED);
        }

        return unitMapper.toResponse(unit);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UnitResponse> getAllUnits() {
        return unitRepository.findAllByDeletedAtIsNull().stream()
                .map(unitMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UnitResponse> searchUnits(UnitSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Unit> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(UnitSpecification.hasCode(request.getKeyword()))
                    .or(UnitSpecification.hasName(request.getKeyword())));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(UnitSpecification.isNotDeleted());
            if (request.getStatus() != null) {
                spec = spec.and(UnitSpecification.hasStatus(request.getStatus()));
            }
        } else {
            spec = spec.and(UnitSpecification.isDeleted());
        }

        return unitRepository.findAll(spec, pageable)
                .map(unitMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteUnit(String id) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UNIT_NOT_FOUND));

        if (unit.getDeletedAt() != null) {
            throw new AppException(ErrorCode.UNIT_ALREADY_DELETED);
        }

        if (productRepository.existsByUnitIdAndDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.UNIT_HAS_PRODUCTS);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        unit.setCode(prefix + unit.getCode());
        unit.setName(prefix + unit.getName());
        unit.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        unit.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        unit.setDeletedBy(currentUserId);
        unit.setUpdatedBy(currentUserId);

        unitRepository.save(unit);
    }

    @Override
    @Transactional
    public UnitResponse restoreUnit(String id) {
        Unit unit = unitRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UNIT_NOT_FOUND));

        if (unit.getDeletedAt() == null) {
            throw new AppException(ErrorCode.UNIT_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(unit.getCode());
        String originalName = StringUtil.removeDeletedPrefix(unit.getName());

        if (unitRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.UNIT_CODE_DUPLICATED);
        }

        unit.setCode(originalCode);
        unit.setName(originalName);
        unit.setDeletedAt(null);
        unit.setDeletedBy(null);
        
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        unit.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        unit.setUpdatedBy(currentUserId);

        unit = unitRepository.save(unit);
        return unitMapper.toResponse(unit);
    }
}
