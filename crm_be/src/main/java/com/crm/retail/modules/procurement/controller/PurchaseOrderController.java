package com.crm.retail.modules.procurement.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.procurement.dto.request.CreatePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.request.PurchaseOrderSearchRequest;
import com.crm.retail.modules.procurement.dto.request.ReceivePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.request.UpdatePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.response.PurchaseOrderResponse;
import com.crm.retail.modules.procurement.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/purchase-orders")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PostMapping
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:CREATE')")
    public ApiSuccessResponse<PurchaseOrderResponse> createPurchaseOrder(@Valid @RequestBody CreatePurchaseOrderRequest request) {
        PurchaseOrderResponse response = purchaseOrderService.createPurchaseOrder(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo đơn đặt hàng thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:UPDATE')")
    public ApiSuccessResponse<PurchaseOrderResponse> updatePurchaseOrder(@PathVariable String id, @Valid @RequestBody UpdatePurchaseOrderRequest request) {
        PurchaseOrderResponse response = purchaseOrderService.updatePurchaseOrder(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật đơn đặt hàng thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:READ')")
    public ApiSuccessResponse<PurchaseOrderResponse> getPurchaseOrderById(@PathVariable String id) {
        PurchaseOrderResponse response = purchaseOrderService.getPurchaseOrderById(id);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:READ')")
    public ApiSuccessResponse<Page<PurchaseOrderResponse>> searchPurchaseOrders(PurchaseOrderSearchRequest request) {
        Page<PurchaseOrderResponse> response = purchaseOrderService.searchPurchaseOrders(request);
        return ApiSuccessResponse.of(response);
    }

    @PostMapping("/{id}/receive")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:RECEIVE')")
    public ApiSuccessResponse<PurchaseOrderResponse> receivePurchaseOrder(@PathVariable String id, @Valid @RequestBody ReceivePurchaseOrderRequest request) {
        PurchaseOrderResponse response = purchaseOrderService.receivePurchaseOrder(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Xác nhận nhập kho thực tế thành công");
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:CANCEL')")
    public ApiSuccessResponse<PurchaseOrderResponse> cancelPurchaseOrder(@PathVariable String id) {
        PurchaseOrderResponse response = purchaseOrderService.cancelPurchaseOrder(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Hủy đơn đặt hàng thành công");
    }

    @PostMapping("/{id}/place")
    @PreAuthorize("hasAuthority('PURCHASE_ORDER:UPDATE')")
    public ApiSuccessResponse<PurchaseOrderResponse> placePurchaseOrder(@PathVariable String id) {
        PurchaseOrderResponse response = purchaseOrderService.placePurchaseOrder(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Xác nhận đặt hàng thành công");
    }
}
