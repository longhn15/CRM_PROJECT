package com.crm.retail.modules.warehouse.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.warehouse.dto.request.CreateGoodsReceiptRequest;
import com.crm.retail.modules.warehouse.dto.response.GoodsReceiptItemResponse;
import com.crm.retail.modules.warehouse.dto.response.GoodsReceiptResponse;
import com.crm.retail.modules.warehouse.entity.GoodsReceipt;
import com.crm.retail.modules.warehouse.service.GoodsReceiptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.crm.retail.modules.warehouse.dto.request.GoodsReceiptSearchRequest;
import org.springframework.data.domain.Page;
import java.util.List;

@RestController
@RequestMapping("/api/v1/goods-receipts")
@RequiredArgsConstructor
public class GoodsReceiptController {

    private final GoodsReceiptService goodsReceiptService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<GoodsReceiptResponse> createDraft(@Valid @RequestBody CreateGoodsReceiptRequest request) {
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        GoodsReceipt gr = goodsReceiptService.createDraft(request, currentUserId);
        return ApiSuccessResponse.of(mapToResponse(gr), HttpStatus.CREATED, "Tạo bản nháp phiếu nhập kho thành công");
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<GoodsReceiptResponse> confirmReceipt(@PathVariable String id) {
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        GoodsReceipt gr = goodsReceiptService.confirmReceipt(id, currentUserId);
        return ApiSuccessResponse.of(mapToResponse(gr), HttpStatus.OK, "Xác nhận nhập kho thành công");
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<GoodsReceiptResponse> cancelReceipt(@PathVariable String id) {
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        GoodsReceipt gr = goodsReceiptService.cancelReceipt(id, currentUserId);
        return ApiSuccessResponse.of(mapToResponse(gr), HttpStatus.OK, "Hủy phiếu nhập kho thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<GoodsReceiptResponse> updateDraft(
            @PathVariable String id,
            @Valid @RequestBody CreateGoodsReceiptRequest request) {
        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        GoodsReceipt gr = goodsReceiptService.updateDraft(id, request, currentUserId);
        return ApiSuccessResponse.of(mapToResponse(gr), HttpStatus.OK, "Chỉnh sửa bản nháp phiếu nhập kho thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<GoodsReceiptResponse> getById(@PathVariable String id) {
        GoodsReceipt gr = goodsReceiptService.getById(id);
        return ApiSuccessResponse.of(mapToResponse(gr));
    }

    @GetMapping("/search")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<Page<GoodsReceiptResponse>> searchGoodsReceipts(GoodsReceiptSearchRequest request) {
        Page<GoodsReceiptResponse> response = goodsReceiptService.search(request)
                .map(this::mapToResponse);
        return ApiSuccessResponse.of(response);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<List<GoodsReceiptResponse>> getAll() {
        List<GoodsReceiptResponse> response = goodsReceiptService.getAll().stream()
                .map(this::mapToResponse)
                .toList();
        return ApiSuccessResponse.of(response);
    }

    private GoodsReceiptResponse mapToResponse(GoodsReceipt gr) {
        List<GoodsReceiptItemResponse> items = gr.getItems().stream()
                .map(item -> GoodsReceiptItemResponse.builder()
                        .id(item.getId())
                        .variantId(item.getVariantId())
                        .purchaseOrderItemId(item.getPurchaseOrderItemId())
                        .batchCode(item.getBatchCode())
                        .expiryDate(item.getExpiryDate())
                        .actualQty(item.getActualQty())
                        .unitCost(item.getUnitCost())
                        .build())
                .toList();

        return GoodsReceiptResponse.builder()
                .id(gr.getId())
                .code(gr.getCode())
                .purchaseOrderId(gr.getPurchaseOrderId())
                .storeId(gr.getStoreId())
                .status(gr.getStatus())
                .receivedAt(gr.getReceivedAt())
                .receivedBy(gr.getReceivedBy())
                .note(gr.getNote())
                .items(items)
                .build();
    }
}
