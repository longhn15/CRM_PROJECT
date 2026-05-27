package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.dto.request.ProductSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateProductRequest;
import com.crm.retail.modules.catalog.dto.response.ProductListResponse;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import org.springframework.data.domain.Page;

public interface ProductService {
    ProductResponse createProduct(CreateProductRequest request);
    Page<ProductListResponse> searchProducts(ProductSearchRequest request);
    ProductResponse getProductById(String id);
    ProductResponse updateProduct(String id, UpdateProductRequest request);
    void softDeleteProduct(String id);
    ProductResponse restoreProduct(String id);
    java.util.List<com.crm.retail.modules.catalog.dto.response.ProductAttributeValueResponse> declareAttributeValues(String productId, java.util.List<com.crm.retail.modules.catalog.dto.request.ProductAttributeValueRequest> requests);
    java.util.List<com.crm.retail.modules.catalog.dto.response.ProductVariantResponse> createProductVariantsBatch(String productId, java.util.List<com.crm.retail.modules.catalog.dto.request.BatchProductVariantRequest> requests);
}
