package com.crm.retail.modules.catalog.service.impl;

import com.crm.retail.modules.catalog.dto.response.AttributeTypeResponse;
import com.crm.retail.modules.catalog.entity.AttributeType;
import com.crm.retail.modules.catalog.mapper.AttributeTypeMapper;
import com.crm.retail.modules.catalog.repository.AttributeTypeRepository;
import com.crm.retail.modules.catalog.service.AttributeTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttributeTypeServiceImpl implements AttributeTypeService {

    private final AttributeTypeRepository attributeTypeRepository;
    private final AttributeTypeMapper attributeTypeMapper;

    @Override
    @Transactional(readOnly = true)
    public List<AttributeTypeResponse> getAllAttributeTypes() {
        return attributeTypeRepository.findAll().stream()
                .map(attributeTypeMapper::toResponse)
                .collect(Collectors.toList());
    }
}
