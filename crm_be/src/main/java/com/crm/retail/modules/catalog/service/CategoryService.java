package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateCategoryRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateCategoryRequest;
import com.crm.retail.modules.catalog.dto.request.CategorySearchRequest;
import com.crm.retail.modules.catalog.dto.response.CategoryResponse;
import com.crm.retail.modules.catalog.dto.response.CountsResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface CategoryService {
    CategoryResponse createCategory(CreateCategoryRequest request);
    CategoryResponse updateCategory(String id, UpdateCategoryRequest request);
    CategoryResponse getCategoryById(String id);
    List<CategoryResponse> getAllCategories();
    List<CategoryResponse> getActiveCategories();
    Page<CategoryResponse> searchCategories(CategorySearchRequest request);
    void softDeleteCategory(String id);
    CategoryResponse restoreCategory(String id);
    CountsResponse getCategoryCounts();
    List<CategoryResponse> getParentCategories();
}
