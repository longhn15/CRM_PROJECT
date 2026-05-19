package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.CreateBrandRequest;
import com.crm.retail.modules.catalog.dto.request.BrandSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateBrandRequest;
import com.crm.retail.modules.catalog.dto.response.BrandResponse;
import com.crm.retail.modules.catalog.service.BrandService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog/brands")
@RequiredArgsConstructor
public class BrandController {

    private final BrandService brandService;

    @PostMapping
    @PreAuthorize("hasAuthority('BRAND:CREATE')")
    public ApiSuccessResponse<BrandResponse> createBrand(@Valid @RequestBody CreateBrandRequest request) {
        BrandResponse response = brandService.createBrand(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo thương hiệu thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('BRAND:UPDATE')")
    public ApiSuccessResponse<BrandResponse> updateBrand(@PathVariable String id, @Valid @RequestBody UpdateBrandRequest request) {
        BrandResponse response = brandService.updateBrand(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật thương hiệu thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('BRAND:READ')")
    public ApiSuccessResponse<BrandResponse> getBrandById(@PathVariable String id) {
        return ApiSuccessResponse.of(brandService.getBrandById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('BRAND:READ')")
    public ApiSuccessResponse<Page<BrandResponse>> searchBrands(BrandSearchRequest request) {
        return ApiSuccessResponse.of(brandService.searchBrands(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('BRAND:READ')")
    public ApiSuccessResponse<List<BrandResponse>> getAllBrands() {
        return ApiSuccessResponse.of(brandService.getAllBrands());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('BRAND:DELETE')")
    public ApiSuccessResponse<Void> deleteBrand(@PathVariable String id) {
        brandService.softDeleteBrand(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa thương hiệu thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('BRAND:RESTORE')")
    public ApiSuccessResponse<BrandResponse> restoreBrand(@PathVariable String id) {
        BrandResponse response = brandService.restoreBrand(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục thương hiệu thành công");
    }
}
