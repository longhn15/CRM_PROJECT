package com.crm.retail.modules.product.mapper;

import com.crm.retail.modules.product.dto.response.ProductResponse;
import com.crm.retail.modules.product.entity.Product;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface ProductMapper {

    @Mapping(target = "categoryId", source = "category.id")
    @Mapping(target = "categoryName", source = "category.name")
    ProductResponse toProductResponse(Product product);
}
