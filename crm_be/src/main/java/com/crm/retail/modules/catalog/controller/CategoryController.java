package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.CreateCategoryRequest;
import com.crm.retail.modules.catalog.dto.request.CategorySearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateCategoryRequest;
import com.crm.retail.modules.catalog.dto.response.CountsResponse;
import com.crm.retail.modules.catalog.dto.response.CategoryResponse;
import com.crm.retail.modules.catalog.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    @PreAuthorize("hasAuthority('CATEGORY:CREATE')")
    public ApiSuccessResponse<CategoryResponse> createCategory(@Valid @RequestBody CreateCategoryRequest request) {
        CategoryResponse response = categoryService.createCategory(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo danh mục thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CATEGORY:UPDATE')")
    public ApiSuccessResponse<CategoryResponse> updateCategory(@PathVariable String id, @Valid @RequestBody UpdateCategoryRequest request) {
        CategoryResponse response = categoryService.updateCategory(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật danh mục thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<CategoryResponse> getCategoryById(@PathVariable String id) {
        return ApiSuccessResponse.of(categoryService.getCategoryById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<Page<CategoryResponse>> searchCategories(CategorySearchRequest request) {
        return ApiSuccessResponse.of(categoryService.searchCategories(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<List<CategoryResponse>> getAllCategories() {
        return ApiSuccessResponse.of(categoryService.getAllCategories());
    }

    @GetMapping("/active")
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<List<CategoryResponse>> getActiveCategories() {
        return ApiSuccessResponse.of(categoryService.getActiveCategories());
    }

    @GetMapping("/parents")
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<List<CategoryResponse>> getParentCategories() {
        return ApiSuccessResponse.of(categoryService.getParentCategories());
    }

    @GetMapping("/counts")
    @PreAuthorize("hasAuthority('CATEGORY:READ')")
    public ApiSuccessResponse<CountsResponse> getCategoryCounts() {
        return ApiSuccessResponse.of(categoryService.getCategoryCounts());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('CATEGORY:DELETE')")
    public ApiSuccessResponse<Void> deleteCategory(@PathVariable String id) {
        categoryService.softDeleteCategory(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa danh mục thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('CATEGORY:RESTORE')")
    public ApiSuccessResponse<CategoryResponse> restoreCategory(@PathVariable String id) {
        CategoryResponse response = categoryService.restoreCategory(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục danh mục thành công");
    }
}

