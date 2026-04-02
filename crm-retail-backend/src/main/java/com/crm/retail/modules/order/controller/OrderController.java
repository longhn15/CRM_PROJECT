package com.crm.retail.modules.order.controller;

import com.crm.retail.common.response.ApiResponse;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.order.dto.request.CancelOrderRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import com.crm.retail.modules.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    @PreAuthorize("hasAuthority('order:view')")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getAll(status, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('order:view')")
    public ResponseEntity<ApiResponse<OrderResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('order:create')")
    public ResponseEntity<ApiResponse<OrderResponse>> create(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(orderService.create(request)));
    }

    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasAuthority('order:confirm')")
    public ResponseEntity<ApiResponse<OrderResponse>> confirm(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.confirm(id)));
    }

    @PatchMapping("/{id}/pay")
    @PreAuthorize("hasAuthority('order:pay')")
    public ResponseEntity<ApiResponse<OrderResponse>> pay(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.pay(id)));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('order:cancel')")
    public ResponseEntity<ApiResponse<OrderResponse>> cancel(@PathVariable Long id,
                                                              @RequestBody(required = false) CancelOrderRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.cancel(id, request != null ? request : new CancelOrderRequest())));
    }

    @GetMapping("/{id}/histories")
    @PreAuthorize("hasAuthority('order:view')")
    public ResponseEntity<ApiResponse<List<OrderStatusHistoryResponse>>> getHistories(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getHistories(id)));
    }
}
