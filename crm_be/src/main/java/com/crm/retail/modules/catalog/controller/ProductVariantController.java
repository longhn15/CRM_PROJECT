package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.CreateProductVariantRequest;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import com.crm.retail.modules.catalog.service.ProductVariantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.crm.retail.modules.catalog.dto.request.ProductVariantSearchRequest;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/catalog/variants")
@RequiredArgsConstructor
public class ProductVariantController {

    private final ProductVariantService productVariantService;

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('PRODUCT:READ')")
    public ApiSuccessResponse<Page<ProductVariantResponse>> searchVariants(ProductVariantSearchRequest request) {
        Page<ProductVariantResponse> response = productVariantService.searchVariants(request);
        return ApiSuccessResponse.of(response);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<ProductVariantResponse> createProductVariant(
            @RequestParam String productId,
            @RequestBody @jakarta.validation.Valid CreateProductVariantRequest request) {
        ProductVariantResponse response = productVariantService.createProductVariant(productId, request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo biến thể thành công");
    }

    @PutMapping("/{variantId}")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<ProductVariantResponse> updateProductVariant(
            @PathVariable String variantId,
            @RequestBody @jakarta.validation.Valid com.crm.retail.modules.catalog.dto.request.UpdateProductVariantRequest request) {
        ProductVariantResponse response = productVariantService.updateProductVariant(variantId, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật biến thể thành công");
    }

    @DeleteMapping("/{variantId}")
    @PreAuthorize("hasAuthority('PRODUCT:DELETE')")
    public ApiSuccessResponse<Void> softDeleteProductVariant(@PathVariable String variantId) {
        productVariantService.softDeleteProductVariant(variantId);
        return ApiSuccessResponse.of(null, HttpStatus.OK, "Xóa biến thể thành công");
    }

    @PostMapping("/{variantId}/restore")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<ProductVariantResponse> restoreProductVariant(@PathVariable String variantId) {
        ProductVariantResponse response = productVariantService.restoreProductVariant(variantId);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục biến thể thành công");
    }
}
