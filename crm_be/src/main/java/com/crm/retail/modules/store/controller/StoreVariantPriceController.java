package com.crm.retail.modules.store.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.store.dto.request.StoreVariantPriceRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantPriceResponse;
import com.crm.retail.modules.store.service.StoreVariantPriceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import com.crm.retail.modules.store.dto.request.StoreVariantPriceSearchRequest;
import java.util.List;

@RestController
@RequestMapping("/api/v1/stores")
@RequiredArgsConstructor
public class StoreVariantPriceController {

    private final StoreVariantPriceService storeVariantPriceService;

    @PostMapping("/{storeId}/variants/{variantId}/prices")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<StoreVariantPriceResponse> createPrice(
            @PathVariable String storeId,
            @PathVariable String variantId,
            @Valid @RequestBody StoreVariantPriceRequest request) {
        StoreVariantPriceResponse response = storeVariantPriceService.createPrice(storeId, variantId, request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Thiết lập giá bán cho biến thể thành công");
    }

    @PutMapping("/variants/prices/{priceId}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<StoreVariantPriceResponse> updatePrice(
            @PathVariable String priceId,
            @Valid @RequestBody StoreVariantPriceRequest request) {
        StoreVariantPriceResponse response = storeVariantPriceService.updatePrice(priceId, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật giá bán biến thể thành công");
    }

    @DeleteMapping("/variants/prices/{priceId}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<Void> deletePrice(@PathVariable String priceId) {
        storeVariantPriceService.deletePrice(priceId);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa giá bán biến thể thành công");
    }

    @PostMapping("/variants/prices/{priceId}/restore")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<StoreVariantPriceResponse> restorePrice(@PathVariable String priceId) {
        StoreVariantPriceResponse response = storeVariantPriceService.restorePrice(priceId);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục giá bán biến thể thành công");
    }

    @GetMapping("/{storeId}/variants/{variantId}/prices")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<Page<StoreVariantPriceResponse>> getPrices(
            @PathVariable String storeId,
            @PathVariable String variantId,
            @ModelAttribute StoreVariantPriceSearchRequest request) {
        request.setStoreId(storeId);
        request.setVariantId(variantId);
        Page<StoreVariantPriceResponse> response = storeVariantPriceService.searchPrices(request);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping("/{storeId}/variants/{variantId}/prices/deleted")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<Page<StoreVariantPriceResponse>> getDeletedPrices(
            @PathVariable String storeId,
            @PathVariable String variantId,
            @ModelAttribute StoreVariantPriceSearchRequest request) {
        request.setStoreId(storeId);
        request.setVariantId(variantId);
        Page<StoreVariantPriceResponse> response = storeVariantPriceService.searchDeletedPrices(request);
        return ApiSuccessResponse.of(response);
    }
}
