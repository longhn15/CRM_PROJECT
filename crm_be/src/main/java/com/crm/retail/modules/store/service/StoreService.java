package com.crm.retail.modules.store.service;

import com.crm.retail.modules.store.dto.request.CreateStoreRequest;
import com.crm.retail.modules.store.dto.request.StoreSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreRequest;
import com.crm.retail.modules.store.dto.response.StoreResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface StoreService {
    StoreResponse createStore(CreateStoreRequest request);
    StoreResponse updateStore(String id, UpdateStoreRequest request);
    StoreResponse getStoreById(String id);
    List<StoreResponse> getAllStores();
    Page<StoreResponse> searchStores(StoreSearchRequest request);
    void softDeleteStore(String id);
    StoreResponse restoreStore(String id);
}
