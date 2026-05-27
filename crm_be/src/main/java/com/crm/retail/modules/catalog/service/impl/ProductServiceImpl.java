package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.dto.request.CreateProductVariantRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateProductRequest;
import com.crm.retail.modules.catalog.dto.response.ProductListResponse;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductMedia;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import com.crm.retail.modules.catalog.mapper.ProductMapper;
import com.crm.retail.modules.catalog.repository.ProductMediaRepository;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.catalog.service.ProductService;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.entity.Media;
import com.crm.retail.modules.media.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.crm.retail.common.util.SecurityUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;
import com.crm.retail.modules.catalog.dto.request.ProductSearchRequest;
import com.crm.retail.modules.catalog.specification.ProductSpecification;
import com.crm.retail.modules.catalog.repository.ProductAttributeValueRepository;
import com.crm.retail.modules.catalog.repository.AttributeTypeRepository;
import com.crm.retail.modules.catalog.dto.request.ProductAttributeValueRequest;
import com.crm.retail.modules.catalog.dto.request.BatchProductVariantRequest;
import com.crm.retail.modules.catalog.dto.response.ProductAttributeValueResponse;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final MediaRepository mediaRepository;
    private final ProductMapper productMapper;
    private final ProductVariantRepository productVariantRepository;
    private final ProductAttributeValueRepository productAttributeValueRepository;
    private final AttributeTypeRepository attributeTypeRepository;

    @Override
    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        Map<String, String> errors = new HashMap<>();

        if (productRepository.existsByCode(request.getCode())) {
            errors.put("code", ErrorCode.PRODUCT_CODE_DUPLICATED.getMessage());
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        Product product = Product.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus()
                        : com.crm.retail.modules.catalog.constant.ProductStatus.DRAFT)
                .categoryId(request.getCategoryId())
                .brandId(request.getBrandId())
                .unitId(request.getUnitId())
                .createdBy(currentUserId)
                .updatedBy(currentUserId)
                .mediaList(new ArrayList<>())
                .variants(new ArrayList<>())
                .build();

        Product savedProduct = productRepository.save(product);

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
                            .product(savedProduct)
                            .media(media)
                            .variant(null)
                            .sortOrder(i)
                            .isThumbnail(i == 0)
                            .createdBy(currentUserId)
                            .build();

                    savedProduct.getMediaList().add(pm);
                }
            }
        }

        productRepository.save(savedProduct);
        return productMapper.toResponse(savedProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductListResponse> searchProducts(ProductSearchRequest request) {
        Specification<Product> spec = Specification.where(null);

        if (request.getStatus() != null) {
            spec = spec.and(ProductSpecification.hasStatus(request.getStatus()));
        }

        if (StringUtils.hasText(request.getCategoryId())) {
            spec = spec.and(ProductSpecification.hasCategoryId(request.getCategoryId()));
        }

        if (StringUtils.hasText(request.getBrandId())) {
            spec = spec.and(ProductSpecification.hasBrandId(request.getBrandId()));
        }

        if (StringUtils.hasText(request.getKeyword())) {
            List<String> fullTextIds = productRepository.findIdsByFullText(request.getKeyword());

            Specification<Product> keywordSpec = ProductSpecification.hasId(request.getKeyword())
                    .or(ProductSpecification.codeLike(request.getKeyword()))
                    .or(ProductSpecification.barcodeLike(request.getKeyword()))
                    .or(ProductSpecification.skuLike(request.getKeyword()));

            if (fullTextIds != null && !fullTextIds.isEmpty()) {
                keywordSpec = keywordSpec.or(ProductSpecification.hasIdsIn(fullTextIds));
            }
            spec = spec.and(keywordSpec);
        }

        if (request.getIncludeDeleted() == null || !request.getIncludeDeleted()) {
            spec = spec.and(ProductSpecification.isNotDeleted());
        } else {
            spec = spec.and(ProductSpecification.isDeleted());
        }

        Pageable pageable = PageRequest.of(
                Math.max(request.getPage() - 1, 0),
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        return productRepository.findAll(spec, pageable).map(productMapper::toListResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }
        return productMapper.toResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(String id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setStatus(request.getStatus() != null ? request.getStatus() : product.getStatus());
        product.setCategoryId(request.getCategoryId());
        product.setBrandId(request.getBrandId());
        product.setUnitId(request.getUnitId());
        product.setUpdatedBy(currentUserId);

        // Update media list
        if (request.getMediaIds() != null) {
            List<ProductMedia> oldProductMedias = new ArrayList<>(product.getMediaList());
            List<String> newMediaIds = request.getMediaIds();

            // Soft delete unused media
            for (ProductMedia pm : oldProductMedias) {
                Media media = pm.getMedia();
                if (!newMediaIds.contains(media.getId())) {
                    media.setStatus(MediaStatus.DELETED);
                    media.setUpdatedBy(currentUserId);
                    mediaRepository.save(media);
                }
            }

            // Remove existing relationships
            product.getMediaList().clear();

            for (int i = 0; i < newMediaIds.size(); i++) {
                String mediaId = newMediaIds.get(i);
                Optional<Media> mediaOpt = mediaRepository.findById(mediaId);
                if (mediaOpt.isPresent()) {
                    Media media = mediaOpt.get();

                    media.setStatus(MediaStatus.ACTIVE);
                    media.setUpdatedBy(currentUserId);
                    mediaRepository.save(media);

                    ProductMedia pm = ProductMedia.builder()
                            .product(product)
                            .media(media)
                            .variant(null)
                            .sortOrder(i)
                            .isThumbnail(i == 0)
                            .createdBy(currentUserId)
                            .build();

                    product.getMediaList().add(pm);
                }
            }
        }
        
        Product savedProduct = productRepository.saveAndFlush(product);
        return productMapper.toResponse(savedProduct);
    }

    @Override
    @Transactional
    public void softDeleteProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        String timestamp = String.valueOf(System.currentTimeMillis());
        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        String prefix = "__deleted__" + timestamp + "__";

        product.setCode(prefix + product.getCode());
        product.setName(prefix + product.getName());
        product.setDeletedAt(LocalDateTime.now(ZoneOffset.UTC));
        product.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        product.setDeletedBy(currentUserId);
        product.setUpdatedBy(currentUserId);

        productRepository.save(product);
    }

    @Override
    @Transactional
    public ProductResponse restoreProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() == null) {
            throw new AppException(ErrorCode.PRODUCT_NOT_DELETED);
        }

        String originalCode = StringUtil.removeDeletedPrefix(product.getCode());
        String originalName = StringUtil.removeDeletedPrefix(product.getName());

        if (productRepository.existsByCode(originalCode)) {
            throw new AppException(ErrorCode.PRODUCT_CODE_DUPLICATED);
        }

        product.setCode(originalCode);
        product.setName(originalName);
        product.setDeletedAt(null);
        product.setDeletedBy(null);

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        product.setUpdatedAt(LocalDateTime.now(ZoneOffset.UTC));
        product.setUpdatedBy(currentUserId);

        product = productRepository.save(product);
        return productMapper.toResponse(product);
    }

    private String generateUniqueBarcode() {
        String barcode;
        do {
            String timeStr = String.valueOf(System.currentTimeMillis());
            String last10 = timeStr.length() > 10 ? timeStr.substring(timeStr.length() - 10) : timeStr;
            barcode = "893" + last10;
        } while (productVariantRepository.existsByBarcode(barcode));
        return barcode;
    }

    @Override
    @Transactional
    public List<ProductAttributeValueResponse> declareAttributeValues(String productId,
            List<ProductAttributeValueRequest> requests) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        List<ProductAttributeValueResponse> responses = new ArrayList<>();

        for (ProductAttributeValueRequest req : requests) {
            com.crm.retail.modules.catalog.entity.AttributeType attrType = attributeTypeRepository
                    .findById(req.getAttributeTypeId())
                    .orElseThrow(() -> new AppException(ErrorCode.ATTRIBUTE_TYPE_NOT_FOUND));

            String val = req.getValue().trim();

            com.crm.retail.modules.catalog.entity.ProductAttributeValue pav = productAttributeValueRepository
                    .findByProductIdAndAttributeTypeIdAndValue(productId, attrType.getId(), val)
                    .orElseGet(() -> {
                        com.crm.retail.modules.catalog.entity.ProductAttributeValue newValue = com.crm.retail.modules.catalog.entity.ProductAttributeValue
                                .builder()
                                .product(product)
                                .attributeType(attrType)
                                .value(val)
                                .build();
                        return productAttributeValueRepository.save(newValue);
                    });

            responses.add(ProductAttributeValueResponse.builder()
                    .id(pav.getId())
                    .attributeTypeId(attrType.getId())
                    .attributeTypeName(attrType.getName())
                    .value(pav.getValue())
                    .build());
        }

        return responses;
    }

    @Override
    @Transactional
    public List<ProductVariantResponse> createProductVariantsBatch(String productId,
            List<BatchProductVariantRequest> requests) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (product.getDeletedAt() != null) {
            throw new AppException(ErrorCode.PRODUCT_ALREADY_DELETED);
        }

        // Validate batch constraints first to ensure transactional integrity
        Map<String, String> errors = new HashMap<>();
        for (int i = 0; i < requests.size(); i++) {
            BatchProductVariantRequest req = requests.get(i);
            String sku = req.getSku().trim().toUpperCase();
            if (productVariantRepository.existsBySku(sku)) {
                errors.put("sku_" + i, "Mã SKU '" + sku + "' đã tồn tại trong hệ thống");
            }
            String barcode = req.getBarcode();
            if (barcode != null && barcode.trim().isEmpty()) {
                barcode = null;
            }
            if (barcode != null && productVariantRepository.existsByBarcode(barcode)) {
                errors.put("barcode_" + i, "Mã vạch '" + barcode + "' đã tồn tại trong hệ thống");
            }
        }
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        List<ProductVariantResponse> responses = new ArrayList<>();

        for (BatchProductVariantRequest req : requests) {
            String sku = req.getSku().trim().toUpperCase();
            String barcode = req.getBarcode();
            if (barcode != null && barcode.trim().isEmpty()) {
                barcode = null;
            }
            if (barcode == null) {
                barcode = generateUniqueBarcode();
            }
            boolean isDefault = req.getIsDefault() != null ? req.getIsDefault() : false;
            if (isDefault) {
                // Clear any existing default variants for this product
                for (ProductVariant v : product.getVariants()) {
                    if (Boolean.TRUE.equals(v.getIsDefault())) {
                        v.setIsDefault(false);
                        productVariantRepository.save(v);
                    }
                }
            }
            ProductVariant variant = ProductVariant.builder()
                    .product(product)
                    .name(req.getName() != null ? req.getName().trim() : null)
                    .sku(sku)
                    .barcode(barcode)
                    .status(ProductVariantStatus.ACTIVE)
                    .isDefault(isDefault)
                    .createdBy(currentUserId)
                    .updatedBy(currentUserId)
                    .attributeValues(new ArrayList<>())
                    .mediaList(new ArrayList<>())
                    .build();

            // Populate attribute values
            if (req.getAttributeValueIds() != null) {
                for (String pavId : req.getAttributeValueIds()) {
                    com.crm.retail.modules.catalog.entity.ProductAttributeValue pav = productAttributeValueRepository
                            .findById(pavId)
                            .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_ATTRIBUTE_VALUE_NOT_FOUND));

                    if (!pav.getProduct().getId().equals(productId)) {
                        throw new AppException(ErrorCode.VALIDATION_FAILED);
                    }
                    variant.getAttributeValues().add(pav);
                }
            }

            ProductVariant savedVariant = productVariantRepository.save(variant);

            // Populate media
            if (req.getMediaIds() != null && !req.getMediaIds().isEmpty()) {
                for (int idx = 0; idx < req.getMediaIds().size(); idx++) {
                    String mediaId = req.getMediaIds().get(idx);
                    Media media = mediaRepository.findById(mediaId)
                            .orElseThrow(() -> new AppException(ErrorCode.MEDIA_NOT_FOUND));
                    media.setStatus(MediaStatus.ACTIVE);
                    media.setUpdatedBy(currentUserId);
                    mediaRepository.save(media);
                    com.crm.retail.modules.catalog.entity.ProductMedia pm = com.crm.retail.modules.catalog.entity.ProductMedia
                            .builder()
                            .variant(savedVariant)
                            .media(media)
                            .sortOrder(idx)
                            .isThumbnail(idx == 0)
                            .build();
                    savedVariant.getMediaList().add(pm);
                }
                productVariantRepository.save(savedVariant);
            }
            product.getVariants().add(savedVariant);
            responses.add(productMapper.toVariantResponse(savedVariant));
        }

        productRepository.save(product);
        return responses;
    }
}
