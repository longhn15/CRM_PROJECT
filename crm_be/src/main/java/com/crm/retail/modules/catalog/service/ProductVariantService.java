package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateProductVariantRequest;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import com.crm.retail.modules.catalog.dto.request.UpdateProductVariantRequest;

import com.crm.retail.modules.catalog.dto.request.ProductVariantSearchRequest;
import org.springframework.data.domain.Page;

public interface ProductVariantService {
    ProductVariantResponse createProductVariant(String productId, CreateProductVariantRequest request);
    ProductVariantResponse updateProductVariant(String variantId, UpdateProductVariantRequest request);
    void softDeleteProductVariant(String variantId);
    ProductVariantResponse restoreProductVariant(String variantId);
    Page<ProductVariantResponse> searchVariants(ProductVariantSearchRequest request);
}
