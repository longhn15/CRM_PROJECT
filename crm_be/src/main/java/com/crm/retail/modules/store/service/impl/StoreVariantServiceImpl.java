package com.crm.retail.modules.store.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.store.constant.StoreVariantStatus;
import com.crm.retail.modules.store.dto.request.AssignVariantItem;
import com.crm.retail.modules.store.dto.request.AssignVariantsRequest;
import com.crm.retail.modules.store.dto.request.StoreVariantSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreVariantRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantResponse;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.entity.StoreVariant;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.store.repository.StoreVariantRepository;
import com.crm.retail.modules.store.service.StoreVariantService;
import com.crm.retail.modules.store.specification.StoreVariantSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StoreVariantServiceImpl implements StoreVariantService {

    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StoreVariantRepository storeVariantRepository;

    @Override
    @Transactional
    public List<StoreVariantResponse> assignVariants(String storeId, AssignVariantsRequest request) {
        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        List<StoreVariant> savedVariants = new ArrayList<>();

        for (AssignVariantItem item : request.getItems()) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

            ProductVariant variant = productVariantRepository.findById(item.getVariantId())
                    .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND)); // variant not found

            Optional<StoreVariant> existingOpt = storeVariantRepository.findByStoreIdAndVariantId(storeId, item.getVariantId());
            StoreVariant storeVariant;

            if (existingOpt.isPresent()) {
                // Upsert: update existing store-variant assignment properties
                storeVariant = existingOpt.get();
                storeVariant.setProduct(product);
                storeVariant.setReorderPoint(item.getReorderPoint());
                storeVariant.setSafetyStock(item.getSafetyStock());
                storeVariant.setIsSellable(item.getIsSellable());
                storeVariant.setIsDisplayed(item.getIsDisplayed());
                storeVariant.setStatus(StoreVariantStatus.ACTIVE);
                storeVariant.setDeletedAt(null);
                storeVariant.setDeletedBy(null);
                storeVariant.setUpdatedBy(currentUser);
            } else {
                // Create new assignment
                storeVariant = StoreVariant.builder()
                        .store(store)
                        .product(product)
                        .variant(variant)
                        .reorderPoint(item.getReorderPoint())
                        .safetyStock(item.getSafetyStock())
                        .isSellable(item.getIsSellable())
                        .isDisplayed(item.getIsDisplayed())
                        .status(StoreVariantStatus.ACTIVE)
                        .createdBy(currentUser)
                        .updatedBy(currentUser)
                        .build();
            }

            savedVariants.add(storeVariantRepository.save(storeVariant));
        }

        return savedVariants.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StoreVariantResponse> searchStoreVariants(StoreVariantSearchRequest request) {
        int pageIndex = request.getPage() > 0 ? request.getPage() - 1 : 0;
        Pageable pageable = PageRequest.of(pageIndex, request.getSize(), Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<StoreVariant> spec = Specification.where(StoreVariantSpecification.withAssociations())
                .and(StoreVariantSpecification.hasStoreId(request.getStoreId()))
                .and(StoreVariantSpecification.hasProductId(request.getProductId()))
                .and(StoreVariantSpecification.hasStatus(request.getStatus()))
                .and(StoreVariantSpecification.hasSellable(request.getIsSellable()))
                .and(StoreVariantSpecification.hasDisplayed(request.getIsDisplayed()))
                .and(StoreVariantSpecification.hasKeyword(request.getKeyword()));

        // Also ensure not deleted
        Specification<StoreVariant> notDeletedSpec = (root, query, cb) -> cb.isNull(root.get("deletedAt"));
        spec = spec.and(notDeletedSpec);

        return storeVariantRepository.findAll(spec, pageable)
                .map(this::convertToResponse);
    }

    @Override
    @Transactional
    public StoreVariantResponse updateStoreVariant(String id, UpdateStoreVariantRequest request) {
        StoreVariant storeVariant = storeVariantRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (storeVariant.getDeletedAt() != null) {
            throw new AppException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");

        if (request.getStatus() != null) {
            storeVariant.setStatus(request.getStatus());
        }
        if (request.getIsSellable() != null) {
            storeVariant.setIsSellable(request.getIsSellable());
        }
        if (request.getIsDisplayed() != null) {
            storeVariant.setIsDisplayed(request.getIsDisplayed());
        }
        if (request.getReorderPoint() != null) {
            storeVariant.setReorderPoint(request.getReorderPoint());
        }
        if (request.getSafetyStock() != null) {
            storeVariant.setSafetyStock(request.getSafetyStock());
        }

        storeVariant.setUpdatedBy(currentUser);
        StoreVariant saved = storeVariantRepository.save(storeVariant);
        return convertToResponse(saved);
    }

    @Override
    @Transactional
    public void deleteStoreVariant(String id) {
        StoreVariant storeVariant = storeVariantRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (storeVariant.getDeletedAt() != null) {
            return; // Already deleted
        }

        String currentUser = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        storeVariant.setDeletedAt(LocalDateTime.now());
        storeVariant.setDeletedBy(currentUser);
        storeVariantRepository.save(storeVariant);
    }

    private StoreVariantResponse convertToResponse(StoreVariant sv) {
        if (sv == null) {
            return null;
        }
        return StoreVariantResponse.builder()
                .id(sv.getId())
                .storeId(sv.getStore() != null ? sv.getStore().getId() : null)
                .storeName(sv.getStore() != null ? sv.getStore().getName() : null)
                .storeCode(sv.getStore() != null ? sv.getStore().getCode() : null)
                .productId(sv.getProduct() != null ? sv.getProduct().getId() : null)
                .productName(sv.getProduct() != null ? sv.getProduct().getName() : null)
                .productCode(sv.getProduct() != null ? sv.getProduct().getCode() : null)
                .variantId(sv.getVariant() != null ? sv.getVariant().getId() : null)
                .variantSku(sv.getVariant() != null ? sv.getVariant().getSku() : null)
                .variantName(sv.getVariant() != null ? sv.getVariant().getName() : null)
                .status(sv.getStatus())
                .isSellable(sv.getIsSellable())
                .isDisplayed(sv.getIsDisplayed())
                .reorderPoint(sv.getReorderPoint())
                .safetyStock(sv.getSafetyStock())
                .createdAt(sv.getCreatedAt())
                .createdBy(sv.getCreatedBy())
                .updatedAt(sv.getUpdatedAt())
                .updatedBy(sv.getUpdatedBy())
                .build();
    }
}
