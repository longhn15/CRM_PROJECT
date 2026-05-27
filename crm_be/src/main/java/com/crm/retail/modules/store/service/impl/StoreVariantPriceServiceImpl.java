package com.crm.retail.modules.store.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import com.crm.retail.modules.store.dto.request.StoreVariantPriceRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantPriceResponse;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.entity.StoreVariantPrice;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.store.repository.StoreVariantPriceRepository;
import com.crm.retail.modules.store.service.StoreVariantPriceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.crm.retail.modules.store.dto.request.StoreVariantPriceSearchRequest;
import org.springframework.data.jpa.domain.Specification;
import com.crm.retail.modules.store.specification.StoreVariantPriceSpecification;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreVariantPriceServiceImpl implements StoreVariantPriceService {

    private final StoreRepository storeRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StoreVariantPriceRepository storeVariantPriceRepository;

    @Override
    @Transactional
    public StoreVariantPriceResponse createPrice(String storeId, String variantId, StoreVariantPriceRequest request) {
        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (request.getEndAt() != null && !request.getEndAt().isAfter(request.getStartAt())) {
            throw new AppException(ErrorCode.VALIDATION_FAILED);
        }

        StoreVariantPriceStatus status = request.getStatus() != null ? request.getStatus() : StoreVariantPriceStatus.DRAFT;

        if (status == StoreVariantPriceStatus.APPROVED) {
            validateOverlap(storeId, variantId, null, request.getStartAt(), request.getEndAt());
        }

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");

        StoreVariantPrice price = StoreVariantPrice.builder()
                .store(store)
                .variant(variant)
                .sellingPrice(request.getSellingPrice())
                .currency(request.getCurrency() != null ? request.getCurrency() : "VND")
                .startAt(request.getStartAt())
                .endAt(request.getEndAt())
                .status(status)
                .createdBy(currentUser)
                .updatedBy(currentUser)
                .build();

        StoreVariantPrice saved = storeVariantPriceRepository.save(price);
        return convertToResponse(saved);
    }

    @Override
    @Transactional
    public StoreVariantPriceResponse updatePrice(String priceId, StoreVariantPriceRequest request) {
        StoreVariantPrice price = storeVariantPriceRepository.findById(priceId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (price.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        if (request.getEndAt() != null && !request.getEndAt().isAfter(request.getStartAt())) {
            throw new AppException(ErrorCode.VALIDATION_FAILED);
        }

        StoreVariantPriceStatus status = request.getStatus() != null ? request.getStatus() : price.getStatus();
        LocalDateTime now = LocalDateTime.now();

        // Rule: Expired APPROVED prices (in the past) are read-only and cannot be modified or have their status changed
        if (price.getStatus() == StoreVariantPriceStatus.APPROVED) {
            boolean isPast = price.getEndAt() != null && price.getEndAt().isBefore(now);
            if (isPast) {
                boolean isStatusChanging = status != price.getStatus();
                boolean isPriceChanging = request.getSellingPrice().compareTo(price.getSellingPrice()) != 0;
                boolean isStartChanging = !request.getStartAt().equals(price.getStartAt());
                boolean isEndChanging = (request.getEndAt() == null && price.getEndAt() != null)
                        || (request.getEndAt() != null && !request.getEndAt().equals(price.getEndAt()));
                
                if (isStatusChanging || isPriceChanging || isStartChanging || isEndChanging) {
                    throw new AppException(ErrorCode.HISTORICAL_PRICE_CANNOT_BE_MODIFIED);
                }
            }
        }

        // Rule: Block transitioning currently active APPROVED price to DRAFT
        if (price.getStatus() == StoreVariantPriceStatus.APPROVED && status == StoreVariantPriceStatus.DRAFT) {
            boolean isActive = !price.getStartAt().isAfter(now)
                    && (price.getEndAt() == null || price.getEndAt().isAfter(now));
            if (isActive) {
                throw new AppException(ErrorCode.ACTIVE_PRICE_CANNOT_BE_DRAFT);
            }
        }

        if (status == StoreVariantPriceStatus.APPROVED) {
            validateOverlap(price.getStore().getId(), price.getVariant().getId(), priceId, request.getStartAt(), request.getEndAt());
        }

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");

        price.setSellingPrice(request.getSellingPrice());
        if (request.getCurrency() != null) {
            price.setCurrency(request.getCurrency());
        }
        price.setStartAt(request.getStartAt());
        price.setEndAt(request.getEndAt());
        price.setStatus(status);
        price.setUpdatedBy(currentUser);

        StoreVariantPrice saved = storeVariantPriceRepository.save(price);
        return convertToResponse(saved);
    }

    @Override
    @Transactional
    public void deletePrice(String priceId) {
        StoreVariantPrice price = storeVariantPriceRepository.findById(priceId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (price.getDeletedAt() != null) {
            return; // already deleted
        }

        LocalDateTime now = LocalDateTime.now();
        boolean isActive = price.getStatus() == StoreVariantPriceStatus.APPROVED
                && !price.getStartAt().isAfter(now)
                && (price.getEndAt() == null || price.getEndAt().isAfter(now));

        if (isActive) {
            throw new AppException(ErrorCode.ACTIVE_PRICE_CANNOT_BE_DELETED);
        }

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        price.setDeletedAt(LocalDateTime.now());
        price.setDeletedBy(currentUser);
        storeVariantPriceRepository.save(price);
    }

    @Override
    @Transactional
    public StoreVariantPriceResponse restorePrice(String priceId) {
        StoreVariantPrice price = storeVariantPriceRepository.findById(priceId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (price.getDeletedAt() == null) {
            return convertToResponse(price); // already active
        }

        if (price.getStatus() == StoreVariantPriceStatus.APPROVED) {
            validateOverlap(price.getStore().getId(), price.getVariant().getId(), priceId, price.getStartAt(), price.getEndAt());
        }

        price.setDeletedAt(null);
        price.setDeletedBy(null);

        StoreVariantPrice saved = storeVariantPriceRepository.save(price);
        return convertToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StoreVariantPriceResponse> getPrices(String storeId, String variantId) {
        return storeVariantPriceRepository.findByStoreIdAndVariantIdAndDeletedAtIsNull(storeId, variantId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StoreVariantPriceResponse> searchPrices(StoreVariantPriceSearchRequest request) {
        int pageIndex = request.getPage() > 0 ? request.getPage() - 1 : 0;
        Pageable pageable = PageRequest.of(pageIndex, request.getSize(), Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<StoreVariantPrice> spec = Specification.where(StoreVariantPriceSpecification.isNotDeleted())
                .and(StoreVariantPriceSpecification.hasStoreId(request.getStoreId()))
                .and(StoreVariantPriceSpecification.hasVariantId(request.getVariantId()));

        if (request.getStatus() != null) {
            spec = spec.and(StoreVariantPriceSpecification.hasStatus(request.getStatus()));
        }

        if (request.getFromDate() != null || request.getToDate() != null) {
            spec = spec.and(StoreVariantPriceSpecification.isOverlappingTime(request.getFromDate(), request.getToDate()));
        }

        if (request.getSellingPrice() != null) {
            spec = spec.and(StoreVariantPriceSpecification.hasSellingPrice(request.getSellingPrice()));
        }

        return storeVariantPriceRepository.findAll(spec, pageable).map(this::convertToResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StoreVariantPriceResponse> searchDeletedPrices(StoreVariantPriceSearchRequest request) {
        int pageIndex = request.getPage() > 0 ? request.getPage() - 1 : 0;
        Pageable pageable = PageRequest.of(pageIndex, request.getSize(), Sort.by(Sort.Direction.DESC, "deletedAt"));

        Specification<StoreVariantPrice> spec = Specification.where(StoreVariantPriceSpecification.isDeleted())
                .and(StoreVariantPriceSpecification.hasStoreId(request.getStoreId()))
                .and(StoreVariantPriceSpecification.hasVariantId(request.getVariantId()));

        if (request.getStatus() != null) {
            spec = spec.and(StoreVariantPriceSpecification.hasStatus(request.getStatus()));
        }

        if (request.getFromDate() != null || request.getToDate() != null) {
            spec = spec.and(StoreVariantPriceSpecification.isOverlappingTime(request.getFromDate(), request.getToDate()));
        }

        if (request.getSellingPrice() != null) {
            spec = spec.and(StoreVariantPriceSpecification.hasSellingPrice(request.getSellingPrice()));
        }

        return storeVariantPriceRepository.findAll(spec, pageable).map(this::convertToResponse);
    }

    private void validateOverlap(String storeId, String variantId, String priceId, LocalDateTime startAt, LocalDateTime endAt) {
        boolean hasOverlap = storeVariantPriceRepository.existsOverlappingPrice(
                storeId, variantId, StoreVariantPriceStatus.APPROVED, priceId, startAt, endAt);
        if (hasOverlap) {
            throw new AppException(ErrorCode.PRICE_OVERLAP);
        }
    }

    private StoreVariantPriceResponse convertToResponse(StoreVariantPrice p) {
        StoreVariantPriceStatus displayStatus = p.getDeletedAt() != null
                ? StoreVariantPriceStatus.DELETED
                : p.getStatus();

        return StoreVariantPriceResponse.builder()
                .id(p.getId())
                .storeId(p.getStore().getId())
                .storeName(p.getStore().getName())
                .variantId(p.getVariant().getId())
                .variantName(p.getVariant().getName())
                .variantSku(p.getVariant().getSku())
                .sellingPrice(p.getSellingPrice())
                .currency(p.getCurrency())
                .startAt(p.getStartAt())
                .endAt(p.getEndAt())
                .status(displayStatus)
                .createdAt(p.getCreatedAt())
                .createdBy(p.getCreatedBy())
                .updatedAt(p.getUpdatedAt())
                .updatedBy(p.getUpdatedBy())
                .build();
    }
}
