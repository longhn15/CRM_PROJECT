package com.crm.retail.modules.store.mapper;

import com.crm.retail.modules.store.dto.request.CreateStoreRequest;
import com.crm.retail.modules.store.dto.response.StoreResponse;
import com.crm.retail.modules.store.entity.Store;
import org.springframework.stereotype.Component;

@Component
public class StoreMapper {

    public Store toEntity(CreateStoreRequest request) {
        if (request == null) return null;
        return Store.builder()
                .code(request.getCode())
                .name(request.getName())
                .type(request.getType())
                .phone(request.getPhone())
                .email(request.getEmail())
                .addressLine(request.getAddressLine())
                .ward(request.getWard())
                .district(request.getDistrict())
                .province(request.getProvince())
                .status(request.getStatus())
                .openedAt(request.getOpenedAt())
                .closedAt(request.getClosedAt())
                .build();
    }

    public StoreResponse toResponse(Store store) {
        if (store == null) return null;
        return StoreResponse.builder()
                .id(store.getId())
                .code(store.getCode())
                .name(store.getName())
                .type(store.getType())
                .phone(store.getPhone())
                .email(store.getEmail())
                .addressLine(store.getAddressLine())
                .ward(store.getWard())
                .district(store.getDistrict())
                .province(store.getProvince())
                .status(store.getStatus())
                .openedAt(store.getOpenedAt())
                .closedAt(store.getClosedAt())
                .createdAt(store.getCreatedAt())
                .createdBy(store.getCreatedBy())
                .updatedAt(store.getUpdatedAt())
                .updatedBy(store.getUpdatedBy())
                .deletedAt(store.getDeletedAt())
                .deletedBy(store.getDeletedBy())
                .build();
    }
}
