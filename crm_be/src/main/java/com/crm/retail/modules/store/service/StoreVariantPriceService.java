package com.crm.retail.modules.store.service;

import com.crm.retail.modules.store.dto.request.StoreVariantPriceRequest;
import com.crm.retail.modules.store.dto.request.StoreVariantPriceSearchRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantPriceResponse;
import org.springframework.data.domain.Page;
import java.util.List;

public interface StoreVariantPriceService {
    StoreVariantPriceResponse createPrice(String storeId, String variantId, StoreVariantPriceRequest request);
    StoreVariantPriceResponse updatePrice(String priceId, StoreVariantPriceRequest request);
    void deletePrice(String priceId);
    List<StoreVariantPriceResponse> getPrices(String storeId, String variantId);
    StoreVariantPriceResponse restorePrice(String priceId);
    Page<StoreVariantPriceResponse> searchPrices(StoreVariantPriceSearchRequest request);
    Page<StoreVariantPriceResponse> searchDeletedPrices(StoreVariantPriceSearchRequest request);
}
