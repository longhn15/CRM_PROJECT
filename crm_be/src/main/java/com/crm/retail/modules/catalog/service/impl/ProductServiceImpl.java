package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.util.StringUtil;
import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateProductRequest;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductMedia;
import com.crm.retail.modules.catalog.mapper.ProductMapper;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.catalog.service.ProductService;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.entity.Media;
import com.crm.retail.modules.media.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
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

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.math.BigDecimal;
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

    @Override
    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        Map<String, String> errors = new HashMap<>();

        validatePricingAndInventory(request.getSellingPrice(), request.getCostPrice(), request.getStockQuantity(), errors);

        if (productRepository.existsByCode(request.getCode())) {
            errors.put("code", ErrorCode.PRODUCT_CODE_DUPLICATED.getMessage());
        }

        String barcode = request.getBarcode();
        if (barcode == null || barcode.trim().isEmpty()) {
            barcode = generateUniqueBarcode();
        } else if (productRepository.existsByBarcode(barcode)) {
            errors.put("barcode", ErrorCode.PRODUCT_BARCODE_DUPLICATED.getMessage());
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        Product product = Product.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
            .sellingPrice(request.getSellingPrice())
            .costPrice(request.getCostPrice())
            .stockQuantity(request.getStockQuantity())
                .status(request.getStatus() != null ? request.getStatus() : com.crm.retail.modules.catalog.constant.ProductStatus.DRAFT)
                .categoryId(request.getCategoryId())
                .brandId(request.getBrandId())
                .unitId(request.getUnitId())
                .barcode(barcode)
                .createdBy(currentUserId)
                .updatedBy(currentUserId)
                .mediaList(new ArrayList<>())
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
    public Page<ProductResponse> searchProducts(ProductSearchRequest request) {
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
                    .or(ProductSpecification.barcodeLike(request.getKeyword()));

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

        return productRepository.findAll(spec, pageable).map(productMapper::toResponse);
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

        Map<String, String> errors = new HashMap<>();

        validatePricingAndInventory(request.getSellingPrice(), request.getCostPrice(), request.getStockQuantity(), errors);

        String barcode = request.getBarcode();
        if (barcode != null && !barcode.trim().isEmpty() && !barcode.equals(product.getBarcode())) {
            if (productRepository.existsByBarcode(barcode)) {
                errors.put("barcode", ErrorCode.PRODUCT_BARCODE_DUPLICATED.getMessage());
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setSellingPrice(request.getSellingPrice());
        product.setCostPrice(request.getCostPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setStatus(request.getStatus() != null ? request.getStatus() : product.getStatus());
        product.setCategoryId(request.getCategoryId());
        product.setBrandId(request.getBrandId());
        product.setUnitId(request.getUnitId());
        if (barcode != null && !barcode.trim().isEmpty()) {
            product.setBarcode(barcode);
        }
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
        } while (productRepository.existsByBarcode(barcode));
        return barcode;
    }

    private void validatePricingAndInventory(BigDecimal sellingPrice, BigDecimal costPrice, Integer stockQuantity, Map<String, String> errors) {
        if (sellingPrice == null) {
            errors.put("sellingPrice", "Giá bán không được để trống");
        } else if (sellingPrice.compareTo(BigDecimal.ZERO) < 0) {
            errors.put("sellingPrice", "Giá bán phải lớn hơn hoặc bằng 0");
        }

        if (costPrice == null) {
            errors.put("costPrice", "Giá vốn không được để trống");
        } else if (costPrice.compareTo(BigDecimal.ZERO) < 0) {
            errors.put("costPrice", "Giá vốn phải lớn hơn hoặc bằng 0");
        }

        if (stockQuantity == null) {
            errors.put("stockQuantity", "Tồn kho không được để trống");
        } else if (stockQuantity < 0) {
            errors.put("stockQuantity", "Tồn kho phải lớn hơn hoặc bằng 0");
        }
    }
}
