package com.crm.retail.modules.store.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.store.dto.request.AssignVariantsRequest;
import com.crm.retail.modules.store.dto.request.StoreVariantSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreVariantRequest;
import com.crm.retail.modules.store.dto.response.StoreVariantResponse;
import com.crm.retail.modules.store.service.StoreVariantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/stores")
@RequiredArgsConstructor
public class StoreVariantController {

    private final StoreVariantService storeVariantService;

    @PostMapping("/{storeId}/variants/assign")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<List<StoreVariantResponse>> assignVariants(
            @PathVariable String storeId,
            @Valid @RequestBody AssignVariantsRequest request) {
        List<StoreVariantResponse> response = storeVariantService.assignVariants(storeId, request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Gán biến thể vào store thành công");
    }

    @GetMapping("/variants")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<Page<StoreVariantResponse>> searchStoreVariants(
            StoreVariantSearchRequest request) {
        Page<StoreVariantResponse> response = storeVariantService.searchStoreVariants(request);
        return ApiSuccessResponse.of(response);
    }

    @PutMapping("/variants/{id}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<StoreVariantResponse> updateStoreVariant(
            @PathVariable String id,
            @Valid @RequestBody UpdateStoreVariantRequest request) {
        StoreVariantResponse response = storeVariantService.updateStoreVariant(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật biến thể store thành công");
    }

    @DeleteMapping("/variants/{id}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<Void> deleteStoreVariant(@PathVariable String id) {
        storeVariantService.deleteStoreVariant(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa biến thể khỏi store thành công");
    }
}
