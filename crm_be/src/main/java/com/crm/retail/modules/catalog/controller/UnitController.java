package com.crm.retail.modules.catalog.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.catalog.dto.request.CreateUnitRequest;
import com.crm.retail.modules.catalog.dto.request.UnitSearchRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateUnitRequest;
import com.crm.retail.modules.catalog.dto.response.UnitResponse;
import com.crm.retail.modules.catalog.service.UnitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog/units")
@RequiredArgsConstructor
public class UnitController {

    private final UnitService unitService;

    @PostMapping
    @PreAuthorize("hasAuthority('UNIT:CREATE')")
    public ApiSuccessResponse<UnitResponse> createUnit(@Valid @RequestBody CreateUnitRequest request) {
        UnitResponse response = unitService.createUnit(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo đơn vị tính thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('UNIT:UPDATE')")
    public ApiSuccessResponse<UnitResponse> updateUnit(@PathVariable String id, @Valid @RequestBody UpdateUnitRequest request) {
        UnitResponse response = unitService.updateUnit(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật đơn vị tính thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('UNIT:READ')")
    public ApiSuccessResponse<UnitResponse> getUnitById(@PathVariable String id) {
        return ApiSuccessResponse.of(unitService.getUnitById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('UNIT:READ')")
    public ApiSuccessResponse<Page<UnitResponse>> searchUnits(UnitSearchRequest request) {
        return ApiSuccessResponse.of(unitService.searchUnits(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('UNIT:READ')")
    public ApiSuccessResponse<List<UnitResponse>> getAllUnits() {
        return ApiSuccessResponse.of(unitService.getAllUnits());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('UNIT:DELETE')")
    public ApiSuccessResponse<Void> deleteUnit(@PathVariable String id) {
        unitService.softDeleteUnit(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa đơn vị tính thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('UNIT:RESTORE')")
    public ApiSuccessResponse<UnitResponse> restoreUnit(@PathVariable String id) {
        UnitResponse response = unitService.restoreUnit(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục đơn vị tính thành công");
    }
}
