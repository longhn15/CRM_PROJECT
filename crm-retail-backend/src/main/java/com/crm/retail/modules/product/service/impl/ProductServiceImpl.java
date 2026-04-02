package com.crm.retail.modules.product.service.impl;

import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.common.util.CodeGenerator;
import com.crm.retail.modules.category.entity.Category;
import com.crm.retail.modules.category.repository.CategoryRepository;
import com.crm.retail.modules.product.dto.request.CreateProductRequest;
import com.crm.retail.modules.product.dto.request.UpdateProductRequest;
import com.crm.retail.modules.product.dto.response.ProductResponse;
import com.crm.retail.modules.product.entity.Product;
import com.crm.retail.modules.product.mapper.ProductMapper;
import com.crm.retail.modules.product.repository.ProductRepository;
import com.crm.retail.modules.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> getAll(String search, Long categoryId, String status, Pageable pageable) {
        Page<ProductResponse> page = productRepository
                .searchProducts(search, categoryId, status, pageable)
                .map(productMapper::toProductResponse);
        return PageResponse.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        return productMapper.toProductResponse(findById(id));
    }

    @Override
    @Transactional
    public ProductResponse create(CreateProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new BusinessException("SKU_EXISTS", "SKU already exists: " + request.getSku());
        }
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));

        Product product = Product.builder()
                .productCode(CodeGenerator.generate("PRO"))
                .sku(request.getSku())
                .name(request.getName())
                .category(category)
                .sellingPrice(request.getSellingPrice())
                .costPrice(request.getCostPrice())
                .stockQuantity(request.getStockQuantity())
                .imageUrl(request.getImageUrl())
                .description(request.getDescription())
                .status("ACTIVE")
                .build();

        return productMapper.toProductResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductResponse update(Long id, UpdateProductRequest request) {
        Product product = findById(id);

        if (request.getName() != null) product.setName(request.getName());
        if (request.getSellingPrice() != null) product.setSellingPrice(request.getSellingPrice());
        if (request.getCostPrice() != null) product.setCostPrice(request.getCostPrice());
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());
        if (request.getImageUrl() != null) product.setImageUrl(request.getImageUrl());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
            product.setCategory(category);
        }
        return productMapper.toProductResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void changeStatus(Long id, String status) {
        if (!status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new BusinessException("Invalid product status: " + status);
        }
        Product product = findById(id);
        product.setStatus(status);
        productRepository.save(product);
    }

    private Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }
}
