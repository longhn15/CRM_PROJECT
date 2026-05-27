package com.crm.retail.modules.store.service;

import com.crm.retail.modules.store.dto.request.AssignVariantsRequest;
import com.crm.retail.modules.store.dto.request.StoreVariantSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreVariantRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface StoreVariantService {
    List<StoreVariantResponse> assignVariants(String storeId, AssignVariantsRequest request);
    Page<StoreVariantResponse> searchStoreVariants(StoreVariantSearchRequest request);
    StoreVariantResponse updateStoreVariant(String id, UpdateStoreVariantRequest request);
    void deleteStoreVariant(String id);
}
