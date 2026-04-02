package com.crm.retail.modules.category.service;

import com.crm.retail.modules.category.dto.CategoryResponse;
import com.crm.retail.modules.category.dto.CreateCategoryRequest;

import java.util.List;

public interface CategoryService {
    List<CategoryResponse> getAll();
    CategoryResponse getById(Long id);
    CategoryResponse create(CreateCategoryRequest request);
    CategoryResponse update(Long id, CreateCategoryRequest request);
}
