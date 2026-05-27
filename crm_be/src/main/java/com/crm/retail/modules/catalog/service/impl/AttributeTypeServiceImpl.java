package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.AttributeTypeRequest;
import com.crm.retail.modules.catalog.dto.request.AttributeTypeSearchRequest;
import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import com.crm.retail.modules.catalog.entity.AttributeType;
import com.crm.retail.modules.catalog.mapper.AttributeTypeMapper;
import com.crm.retail.modules.catalog.repository.AttributeTypeRepository;
import com.crm.retail.modules.catalog.repository.ProductAttributeValueRepository;
import com.crm.retail.modules.catalog.service.AttributeTypeService;
import com.crm.retail.modules.catalog.specification.AttributeTypeSpecification;
import lombok.RequiredArgsConstructor;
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
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttributeTypeServiceImpl implements AttributeTypeService {

    private final AttributeTypeRepository attributeTypeRepository;
    private final AttributeTypeMapper attributeTypeMapper;
    private final ProductAttributeValueRepository productAttributeValueRepository;

    @Override
    @Transactional(readOnly = true)
    public List<AttributeTypeResponse> getAllAttributeTypes() {
        return attributeTypeRepository.findAllByDeletedAtIsNull().stream()
                .map(attributeTypeMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AttributeTypeResponse> searchAttributeTypes(AttributeTypeSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<AttributeType> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(AttributeTypeSpecification.hasCode(request.getKeyword()))
                    .or(AttributeTypeSpecification.hasName(request.getKeyword())));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(AttributeTypeSpecification.isNotDeleted());
        } else {
            spec = spec.and(AttributeTypeSpecification.isDeleted());
        }

        return attributeTypeRepository.findAll(spec, pageable)
                .map(attributeTypeMapper::toResponse);
    }

    @Override
    @Transactional
    public AttributeTypeResponse createAttributeType(AttributeTypeRequest request) {
        String code = request.getCode().trim().toUpperCase();
        if (attributeTypeRepository.existsByCodeAndDeletedAtIsNull(code)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Mã loại thuộc tính '" + code + "' đã tồn tại");
        }

        AttributeType attributeType = AttributeType.builder()
                .name(request.getName().trim())
                .code(code)
                .createdBy(SecurityUtils.getCurrentUserId().orElse(null))
                .build();

        AttributeType saved = attributeTypeRepository.save(attributeType);
        return attributeTypeMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public AttributeTypeResponse updateAttributeType(String id, AttributeTypeRequest request) {
        AttributeType attributeType = attributeTypeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ATTRIBUTE_TYPE_NOT_FOUND));

        if (attributeType.getDeletedAt() != null) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Không thể chỉnh sửa loại thuộc tính đã bị xóa");
        }

        String code = request.getCode().trim().toUpperCase();
        if (!attributeType.getCode().equalsIgnoreCase(code) && attributeTypeRepository.existsByCodeAndDeletedAtIsNull(code)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Mã loại thuộc tính '" + code + "' đã tồn tại");
        }

        attributeType.setName(request.getName().trim());
        attributeType.setCode(code);
        attributeType.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse(null));

        AttributeType saved = attributeTypeRepository.save(attributeType);
        return attributeTypeMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteAttributeType(String id) {
        AttributeType attributeType = attributeTypeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ATTRIBUTE_TYPE_NOT_FOUND));

        if (attributeType.getDeletedAt() != null) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Loại thuộc tính này đã được xóa trước đó");
        }

        // Kiểm tra xem có bất kỳ sản phẩm (chưa bị xóa) nào đang sử dụng loại thuộc tính này hay không
        if (productAttributeValueRepository.existsByAttributeTypeIdAndProductDeletedAtIsNull(id)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Không thể xóa loại thuộc tính này vì đang có sản phẩm sử dụng");
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        attributeType.setCode(prefix + attributeType.getCode());
        attributeType.setName(prefix + attributeType.getName());
        attributeType.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        attributeType.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        attributeType.setDeletedBy(currentUserId);
        attributeType.setUpdatedBy(currentUserId);

        attributeTypeRepository.save(attributeType);
    }

    @Override
    @Transactional
    public AttributeTypeResponse restoreAttributeType(String id) {
        AttributeType attributeType = attributeTypeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ATTRIBUTE_TYPE_NOT_FOUND));

        if (attributeType.getDeletedAt() == null) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Loại thuộc tính chưa bị xóa");
        }

        String originalCode = StringUtil.removeDeletedPrefix(attributeType.getCode());
        String originalName = StringUtil.removeDeletedPrefix(attributeType.getName());

        if (attributeTypeRepository.existsByCodeAndDeletedAtIsNull(originalCode)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Mã loại thuộc tính '" + originalCode + "' đã tồn tại");
        }

        attributeType.setCode(originalCode);
        attributeType.setName(originalName);
        attributeType.setDeletedAt(null);
        attributeType.setDeletedBy(null);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        attributeType.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        attributeType.setUpdatedBy(currentUserId);

        attributeType = attributeTypeRepository.save(attributeType);
        return attributeTypeMapper.toResponse(attributeType);
    }
}
