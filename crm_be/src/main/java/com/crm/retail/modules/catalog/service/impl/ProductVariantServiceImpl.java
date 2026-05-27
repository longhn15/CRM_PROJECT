package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import com.crm.retail.modules.catalog.dto.request.CreateProductVariantRequest;
import com.crm.retail.modules.catalog.dto.request.ProductVariantSearchRequest;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import org.springframework.data.domain.Page;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductMedia;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.mapper.ProductMapper;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.catalog.service.ProductVariantService;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.entity.Media;
import com.crm.retail.modules.media.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductVariantServiceImpl implements ProductVariantService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final MediaRepository mediaRepository;
    private final com.crm.retail.modules.catalog.repository.ProductAttributeValueRepository productAttributeValueRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional
    public ProductVariantResponse createProductVariant(String productId, CreateProductVariantRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        Map<String, String> errors = new HashMap<>();
        String sku = request.getSku().trim().toUpperCase();

        if (productVariantRepository.existsBySku(sku)) {
            errors.put("sku", "Mã SKU này đã tồn tại trong hệ thống");
        }

        String barcode = request.getBarcode();
        if (barcode != null && barcode.trim().isEmpty()) {
            barcode = null;
        }

        if (barcode != null && productVariantRepository.existsByBarcode(barcode)) {
            errors.put("barcode", ErrorCode.PRODUCT_BARCODE_DUPLICATED.getMessage());
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .name(request.getName() != null ? request.getName().trim() : null)
                .sku(sku)
                .barcode(barcode)
                .status(request.getStatus() != null ? request.getStatus() : ProductVariantStatus.ACTIVE)
                .isDefault(false)
                .createdBy(currentUserId)
                .updatedBy(currentUserId)
                .attributeValues(new ArrayList<>())
                .mediaList(new ArrayList<>())
                .build();

        ProductVariant savedVariant = productVariantRepository.save(variant);
        product.getVariants().add(savedVariant);

        if (request.getMediaIds() != null && !request.getMediaIds().isEmpty()) {
            List<String> mediaIds = request.getMediaIds();
            for (int i = 0; i < mediaIds.size(); i++) {
                String mediaId = mediaIds.get(i);
                Optional<Media> mediaOpt = mediaRepository.findById(mediaId);
                if (mediaOpt.isPresent()) {
                    Media media = mediaOpt.get();

                    media.setStatus(MediaStatus.ACTIVE);
                    media.setUpdatedBy(currentUserId);
                    mediaRepository.save(media);

                    ProductMedia pm = ProductMedia.builder()
                            .media(media)
                            .variant(savedVariant)
                            .sortOrder(i)
                            .isThumbnail(false)
                            .createdBy(currentUserId)
                            .build();

                    savedVariant.getMediaList().add(pm);
                }
            }
            productRepository.save(product);
            savedVariant = productVariantRepository.save(savedVariant);
        }

        return productMapper.toVariantResponse(savedVariant);
    }

    @Override
    @Transactional
    public ProductVariantResponse updateProductVariant(String variantId, com.crm.retail.modules.catalog.dto.request.UpdateProductVariantRequest request) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND)); // Or create VARIANT_NOT_FOUND

        if (variant.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED); // Or VARIANT_ALREADY_DELETED
        }

        Map<String, String> errors = new HashMap<>();
        String sku = request.getSku() != null ? request.getSku().trim().toUpperCase() : variant.getSku();

        if (!sku.equals(variant.getSku()) && productVariantRepository.existsBySku(sku)) {
            errors.put("sku", "Mã SKU này đã tồn tại trong hệ thống");
        }

        String barcode = request.getBarcode();
        if (barcode != null && barcode.trim().isEmpty()) {
            barcode = null;
        }

        if (barcode != null && !barcode.equals(variant.getBarcode()) && productVariantRepository.existsByBarcode(barcode)) {
            errors.put("barcode", ErrorCode.PRODUCT_BARCODE_DUPLICATED.getMessage());
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        variant.setSku(sku);
        if (request.getName() != null) variant.setName(request.getName().trim());
        variant.setBarcode(barcode);
        if (request.getStatus() != null) variant.setStatus(request.getStatus());
        variant.setUpdatedBy(currentUserId);

        // Update attribute values
        if (request.getAttributeValueIds() != null) {
            List<com.crm.retail.modules.catalog.entity.ProductAttributeValue> newAttributes = new ArrayList<>();
            for (String avId : request.getAttributeValueIds()) {
                Optional<com.crm.retail.modules.catalog.entity.ProductAttributeValue> avOpt = 
                        productAttributeValueRepository.findById(avId);
                avOpt.ifPresent(newAttributes::add);
            }
            variant.setAttributeValues(newAttributes);
        }

        // Handle Media using a union/merge approach
        if (request.getMediaIds() != null) {
            Product product = variant.getProduct();
            List<String> newMediaIds = request.getMediaIds();
            List<ProductMedia> existingMedias = new ArrayList<>(variant.getMediaList());

            // 1. Remove media that are no longer in the new list
            for (ProductMedia pm : existingMedias) {
                if (!newMediaIds.contains(pm.getMedia().getId())) {
                    variant.getMediaList().remove(pm);
                    // No longer need to remove from product because we are not adding variant media to product
                    
                    Media media = pm.getMedia();
                    media.setStatus(MediaStatus.DELETED);
                    media.setUpdatedBy(currentUserId);
                    mediaRepository.save(media);
                }
            }

            // 2. Add new media and update sort order
            for (int i = 0; i < newMediaIds.size(); i++) {
                String mediaId = newMediaIds.get(i);
                
                // Check if it already exists
                Optional<ProductMedia> existingPmOpt = variant.getMediaList().stream()
                        .filter(pm -> pm.getMedia().getId().equals(mediaId))
                        .findFirst();

                if (existingPmOpt.isPresent()) {
                    // Update sort order
                    ProductMedia existingPm = existingPmOpt.get();
                    existingPm.setSortOrder(i);
                } else {
                    // Add new media
                    Optional<Media> mediaOpt = mediaRepository.findById(mediaId);
                    if (mediaOpt.isPresent()) {
                        Media media = mediaOpt.get();
                        media.setStatus(MediaStatus.ACTIVE);
                        media.setUpdatedBy(currentUserId);
                        mediaRepository.save(media);

                        ProductMedia newPm = ProductMedia.builder()
                                .media(media)
                                .variant(variant)
                                .sortOrder(i)
                                .isThumbnail(false)
                                .createdBy(currentUserId)
                                .build();

                        variant.getMediaList().add(newPm);
                    }
                }
            }
        }

        ProductVariant savedVariant = productVariantRepository.save(variant);
        return productMapper.toVariantResponse(savedVariant);
    }

    @Override
    @Transactional
    public void softDeleteProductVariant(String variantId) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND)); // Or a new ErrorCode like PRODUCT_VARIANT_NOT_FOUND

        if (variant.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        variant.setSku(prefix + variant.getSku());
        if (variant.getBarcode() != null) {
            variant.setBarcode(prefix + variant.getBarcode());
        }
        variant.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        variant.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        variant.setDeletedBy(currentUserId);
        variant.setUpdatedBy(currentUserId);

        productVariantRepository.save(variant);
    }

    @Override
    @Transactional
    public ProductVariantResponse restoreProductVariant(String variantId) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (variant.getDeletedAt() == null) {
            throw new AppException(ErrorCode.PRODUCT_NOT_DELETED);
        }

        String originalSku = StringUtil.removeDeletedPrefix(variant.getSku());
        String originalBarcode = variant.getBarcode() != null ? StringUtil.removeDeletedPrefix(variant.getBarcode()) : null;

        if (productVariantRepository.existsBySku(originalSku)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED); // Using a generic one if SKU duplicate isn't explicitly defined
        }
        if (originalBarcode != null && productVariantRepository.existsByBarcode(originalBarcode)) {
            throw new AppException(ErrorCode.VALIDATION_FAILED);
        }

        variant.setSku(originalSku);
        variant.setBarcode(originalBarcode);
        variant.setDeletedAt(null);
        variant.setDeletedBy(null);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        variant.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        variant.setUpdatedBy(currentUserId);

        variant = productVariantRepository.save(variant);
        return productMapper.toVariantResponse(variant);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductVariantResponse> searchVariants(ProductVariantSearchRequest request) {
        org.springframework.data.jpa.domain.Specification<ProductVariant> spec = org.springframework.data.jpa.domain.Specification.where(null);

        if (request.getStatus() != null) {
            spec = spec.and(com.crm.retail.modules.catalog.specification.ProductVariantSpecification.hasStatus(request.getStatus()));
        }

        if (org.springframework.util.StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(com.crm.retail.modules.catalog.specification.ProductVariantSpecification.keywordLike(request.getKeyword()));
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(com.crm.retail.modules.catalog.specification.ProductVariantSpecification.isNotDeleted());
        } else {
            spec = spec.and(com.crm.retail.modules.catalog.specification.ProductVariantSpecification.isDeleted());
        }

        spec = spec.and(com.crm.retail.modules.catalog.specification.ProductVariantSpecification.fetchProductAndUnit());

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(request.getPage() - 1, 0),
                request.getSize(),
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));

        return productVariantRepository.findAll(spec, pageable).map(productMapper::toVariantResponse);
    }
}
