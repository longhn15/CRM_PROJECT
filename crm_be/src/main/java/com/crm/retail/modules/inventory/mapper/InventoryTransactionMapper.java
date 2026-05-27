package com.crm.retail.modules.inventory.mapper;

import com.crm.retail.modules.inventory.dto.response.InventoryTransactionResponse;
import com.crm.retail.modules.inventory.entity.InventoryTransaction;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface InventoryTransactionMapper {

    @Mapping(target = "qty", source = "qtyChange")
    @Mapping(target = "operatorId", expression = "java(tx.getCreatedBy() != null ? tx.getCreatedBy() : \"Hệ thống\")")
    @Mapping(target = "sku", ignore = true)
    @Mapping(target = "variantName", ignore = true)
    @Mapping(target = "unitName", ignore = true)
    InventoryTransactionResponse toResponse(InventoryTransaction tx);
}
