package com.crm.retail.modules.category.service.impl;

import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.common.util.CodeGenerator;
import com.crm.retail.modules.category.dto.CategoryResponse;
import com.crm.retail.modules.category.dto.CreateCategoryRequest;
import com.crm.retail.modules.category.entity.Category;
import com.crm.retail.modules.category.mapper.CategoryMapper;
import com.crm.retail.modules.category.repository.CategoryRepository;
import com.crm.retail.modules.category.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(categoryMapper::toCategoryResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getById(Long id) {
        return categoryMapper.toCategoryResponse(findById(id));
    }

    @Override
    @Transactional
    public CategoryResponse create(CreateCategoryRequest request) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new BusinessException("Category name already exists: " + request.getName());
        }
        Category category = Category.builder()
                .categoryCode(CodeGenerator.generate("CAT"))
                .name(request.getName())
                .description(request.getDescription())
                .status("ACTIVE")
                .build();
        return categoryMapper.toCategoryResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse update(Long id, CreateCategoryRequest request) {
        Category category = findById(id);
        if (StringUtils.hasText(request.getName()) && !request.getName().equals(category.getName())) {
            if (categoryRepository.existsByName(request.getName())) {
                throw new BusinessException("Category name already exists: " + request.getName());
            }
            category.setName(request.getName());
        }
        if (request.getDescription() != null) category.setDescription(request.getDescription());
        return categoryMapper.toCategoryResponse(categoryRepository.save(category));
    }

    private Category findById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }
}
