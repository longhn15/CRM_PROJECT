package com.crm.retail.modules.product.service;

import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.product.dto.request.CreateProductRequest;
import com.crm.retail.modules.product.dto.request.UpdateProductRequest;
import com.crm.retail.modules.product.dto.response.ProductResponse;
import org.springframework.data.domain.Pageable;

public interface ProductService {
    PageResponse<ProductResponse> getAll(String search, Long categoryId, String status, Pageable pageable);
    ProductResponse getById(Long id);
    ProductResponse create(CreateProductRequest request);
    ProductResponse update(Long id, UpdateProductRequest request);
    void changeStatus(Long id, String status);
}
