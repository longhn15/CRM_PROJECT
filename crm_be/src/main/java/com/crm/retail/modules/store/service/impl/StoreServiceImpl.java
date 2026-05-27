package com.crm.retail.modules.store.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.dto.request.CreateStoreRequest;
import com.crm.retail.modules.store.dto.request.StoreSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreRequest;
import com.crm.retail.modules.store.dto.response.StoreResponse;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.mapper.StoreMapper;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.store.service.StoreService;
import com.crm.retail.modules.store.specification.StoreSpecification;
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
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreServiceImpl implements StoreService {

    private final StoreRepository storeRepository;
    private final StoreMapper storeMapper;

    @Override
    @Transactional
    public StoreResponse createStore(CreateStoreRequest request) {
        if (!request.getClosedAt().isAfter(request.getOpenedAt())) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Giờ đóng cửa phải sau giờ mở cửa");
        }

        if (storeRepository.existsByCode(request.getCode())) {
            throw new AppException(ErrorCode.STORE_CODE_DUPLICATED);
        }

        Store store = storeMapper.toEntity(request);
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        store.setCreatedBy(currentUserId);
        store.setUpdatedBy(currentUserId);

        return storeMapper.toResponse(storeRepository.save(store));
    }

    @Override
    @Transactional
    public StoreResponse updateStore(String id, UpdateStoreRequest request) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        if (store.getDeletedAt() != null) {
            throw new AppException(ErrorCode.STORE_ALREADY_DELETED);
        }

        if (!request.getClosedAt().isAfter(request.getOpenedAt())) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Giờ đóng cửa phải sau giờ mở cửa");
        }

        store.setName(request.getName());
        store.setType(request.getType());
        store.setPhone(request.getPhone());
        store.setEmail(request.getEmail());
        store.setAddressLine(request.getAddressLine());
        store.setWard(request.getWard());
        store.setDistrict(request.getDistrict());
        store.setProvince(request.getProvince());
        store.setStatus(request.getStatus());
        store.setOpenedAt(request.getOpenedAt());
        store.setClosedAt(request.getClosedAt());
        store.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return storeMapper.toResponse(storeRepository.save(store));
    }

    @Override
    public StoreResponse getStoreById(String id) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));
        return storeMapper.toResponse(store);
    }

    @Override
    public List<StoreResponse> getAllStores() {
        Specification<Store> spec = StoreSpecification.isNotDeleted();
        return storeRepository.findAll(spec).stream()
                .map(storeMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<StoreResponse> searchStores(StoreSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Store> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(Specification.where(StoreSpecification.hasCode(request.getKeyword()))
                    .or(StoreSpecification.hasName(request.getKeyword())));
        }

        if (request.getType() != null) {
            spec = spec.and(StoreSpecification.hasType(request.getType()));
        }

        if (request.getStatus() != null) {
            spec = spec.and(StoreSpecification.hasStatus(request.getStatus()));
        }

        if (StringUtils.hasText(request.getProvince())) {
            spec = spec.and(StoreSpecification.hasProvince(request.getProvince()));
        }

        if (StringUtils.hasText(request.getDistrict())) {
            spec = spec.and(StoreSpecification.hasDistrict(request.getDistrict()));
        }

        if (StringUtils.hasText(request.getWard())) {
            spec = spec.and(StoreSpecification.hasWard(request.getWard()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(StoreSpecification.isNotDeleted());
        } else {
            spec = spec.and(StoreSpecification.isDeleted());
        }

        return storeRepository.findAll(spec, pageable)
                .map(storeMapper::toResponse);
    }

    @Override
    @Transactional
    public void softDeleteStore(String id) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        if (store.getDeletedAt() != null) {
            throw new AppException(ErrorCode.STORE_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String prefix = "__deleted__" + timestamp + "__";
        store.setCode(prefix + store.getCode());
        store.setName(prefix + store.getName());
        store.setDeletedAt(LocalDateTime.now());
        store.setDeletedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));
        store.setStatus(StoreStatus.DELETED);

        storeRepository.save(store);
    }

    @Override
    @Transactional
    public StoreResponse restoreStore(String id) {
        Store store = storeRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        if (store.getDeletedAt() == null) {
            throw new AppException(ErrorCode.STORE_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(store.getCode());
        String originalName = StringUtil.removeDeletedPrefix(store.getName());

        if (storeRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.STORE_CODE_DUPLICATED);
        }

        store.setCode(originalCode);
        store.setName(originalName);
        store.setDeletedAt(null);
        store.setDeletedBy(null);
        store.setStatus(StoreStatus.ACTIVE);
        store.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return storeMapper.toResponse(storeRepository.save(store));
    }
}
