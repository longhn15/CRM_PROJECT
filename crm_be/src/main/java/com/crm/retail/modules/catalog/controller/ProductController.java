package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.CreateProductRequest;
import com.crm.retail.modules.catalog.dto.request.ProductSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateProductRequest;
import com.crm.retail.modules.catalog.dto.response.ProductListResponse;
import com.crm.retail.modules.catalog.dto.response.ProductResponse;
import com.crm.retail.modules.catalog.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.crm.retail.modules.catalog.dto.request.ProductAttributeValueRequest;
import com.crm.retail.modules.catalog.dto.request.BatchProductVariantRequest;
import com.crm.retail.modules.catalog.dto.response.ProductAttributeValueResponse;
import com.crm.retail.modules.catalog.dto.response.ProductVariantResponse;
import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @PostMapping
    @PreAuthorize("hasAuthority('PRODUCT:CREATE')")
    public ApiSuccessResponse<ProductResponse> createProduct(@RequestBody @Valid CreateProductRequest request) {
        ProductResponse response = productService.createProduct(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo sản phẩm thành công");
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('PRODUCT:READ')")
    public ApiSuccessResponse<Page<ProductListResponse>> searchProducts(ProductSearchRequest request) {
        Page<ProductListResponse> response = productService.searchProducts(request);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT:READ')")
    public ApiSuccessResponse<ProductResponse> getProductById(@PathVariable String id) {
        ProductResponse response = productService.getProductById(id);
        return ApiSuccessResponse.of(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<ProductResponse> updateProduct(
            @PathVariable String id,
            @RequestBody @Valid UpdateProductRequest request) {
        ProductResponse response = productService.updateProduct(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật sản phẩm thành công");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT:DELETE')")
    public ApiSuccessResponse<Void> softDeleteProduct(@PathVariable String id) {
        productService.softDeleteProduct(id);
        return ApiSuccessResponse.of(null, HttpStatus.OK, "Xóa sản phẩm thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<ProductResponse> restoreProduct(@PathVariable String id) {
        ProductResponse response = productService.restoreProduct(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục sản phẩm thành công");
    }

    @PostMapping("/{id}/attribute-values")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<List<ProductAttributeValueResponse>> declareAttributeValues(
            @PathVariable String id,
            @RequestBody List<@Valid ProductAttributeValueRequest> request) {
        List<ProductAttributeValueResponse> response = productService.declareAttributeValues(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Khai báo thuộc tính thành công");
    }

    @PostMapping("/{id}/variants")
    @PreAuthorize("hasAuthority('PRODUCT:UPDATE')")
    public ApiSuccessResponse<List<ProductVariantResponse>> createProductVariantsBatch(
            @PathVariable String id,
            @RequestBody List<@Valid BatchProductVariantRequest> request) {
        List<ProductVariantResponse> response = productService.createProductVariantsBatch(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo danh sách biến thể thành công");
    }
}
