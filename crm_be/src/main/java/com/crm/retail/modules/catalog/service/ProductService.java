package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.dto.request.ProductSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateProductRequest;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import org.springframework.data.domain.Page;

public interface ProductService {
    ProductResponse createProduct(CreateProductRequest request);
    Page<ProductResponse> searchProducts(ProductSearchRequest request);
    ProductResponse getProductById(String id);
    ProductResponse updateProduct(String id, UpdateProductRequest request);
    void softDeleteProduct(String id);
    ProductResponse restoreProduct(String id);
}
