package com.crm.retail.modules.inventory.mapper;

import com.crm.retail.modules.inventory.dto.response.InventoryResponse;
import com.crm.retail.modules.inventory.entity.Inventory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface InventoryMapper {

    @Mapping(target = "sku", ignore = true)
    @Mapping(target = "variantName", ignore = true)
    @Mapping(target = "unitName", ignore = true)
    InventoryResponse toResponse(Inventory inventory);
}
