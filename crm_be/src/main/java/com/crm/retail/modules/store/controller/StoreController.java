package com.crm.retail.modules.store.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.store.dto.request.CreateStoreRequest;
import com.crm.retail.modules.store.dto.request.StoreSearchRequest;
import com.crm.retail.modules.store.dto.request.UpdateStoreRequest;
import com.crm.retail.modules.store.dto.response.StoreResponse;
import com.crm.retail.modules.store.service.StoreService;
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
public class StoreController {

    private final StoreService storeService;

    @PostMapping
    @PreAuthorize("hasAuthority('STORE:CREATE')")
    public ApiSuccessResponse<StoreResponse> createStore(@Valid @RequestBody CreateStoreRequest request) {
        StoreResponse response = storeService.createStore(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo cửa hàng thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STORE:UPDATE')")
    public ApiSuccessResponse<StoreResponse> updateStore(@PathVariable String id, @Valid @RequestBody UpdateStoreRequest request) {
        StoreResponse response = storeService.updateStore(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật cửa hàng thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<StoreResponse> getStoreById(@PathVariable String id) {
        return ApiSuccessResponse.of(storeService.getStoreById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<Page<StoreResponse>> searchStores(StoreSearchRequest request) {
        return ApiSuccessResponse.of(storeService.searchStores(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('STORE:READ')")
    public ApiSuccessResponse<List<StoreResponse>> getAllStores() {
        return ApiSuccessResponse.of(storeService.getAllStores());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('STORE:DELETE')")
    public ApiSuccessResponse<Void> deleteStore(@PathVariable String id) {
        storeService.softDeleteStore(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa cửa hàng thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('STORE:RESTORE')")
    public ApiSuccessResponse<StoreResponse> restoreStore(@PathVariable String id) {
        StoreResponse response = storeService.restoreStore(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục cửa hàng thành công");
    }
}
