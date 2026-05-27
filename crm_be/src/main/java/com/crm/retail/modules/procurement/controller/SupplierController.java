package com.crm.retail.modules.procurement.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.procurement.dto.request.CreateSupplierRequest;
import com.crm.retail.modules.procurement.dto.request.SupplierSearchRequest;
import com.crm.retail.modules.procurement.dto.request.UpdateSupplierRequest;
import com.crm.retail.modules.procurement.dto.response.SupplierResponse;
import com.crm.retail.modules.procurement.service.SupplierService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierService supplierService;

    @PostMapping
    @PreAuthorize("hasAuthority('SUPPLIER:CREATE')")
    public ApiSuccessResponse<SupplierResponse> createSupplier(@Valid @RequestBody CreateSupplierRequest request) {
        SupplierResponse response = supplierService.createSupplier(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo nhà cung cấp thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SUPPLIER:UPDATE')")
    public ApiSuccessResponse<SupplierResponse> updateSupplier(@PathVariable String id, @Valid @RequestBody UpdateSupplierRequest request) {
        SupplierResponse response = supplierService.updateSupplier(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật nhà cung cấp thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SUPPLIER:READ')")
    public ApiSuccessResponse<SupplierResponse> getSupplierById(@PathVariable String id) {
        return ApiSuccessResponse.of(supplierService.getSupplierById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('SUPPLIER:READ')")
    public ApiSuccessResponse<Page<SupplierResponse>> searchSuppliers(SupplierSearchRequest request) {
        return ApiSuccessResponse.of(supplierService.searchSuppliers(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('SUPPLIER:READ')")
    public ApiSuccessResponse<List<SupplierResponse>> getAllSuppliers() {
        return ApiSuccessResponse.of(supplierService.getAllSuppliers());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('SUPPLIER:DELETE')")
    public ApiSuccessResponse<Void> deleteSupplier(@PathVariable String id) {
        supplierService.softDeleteSupplier(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa nhà cung cấp thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('SUPPLIER:RESTORE')")
    public ApiSuccessResponse<SupplierResponse> restoreSupplier(@PathVariable String id) {
        SupplierResponse response = supplierService.restoreSupplier(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục nhà cung cấp thành công");
    }
}
