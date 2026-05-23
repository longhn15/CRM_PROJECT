package com.crm.retail.modules.order.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import com.crm.retail.modules.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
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
    @PreAuthorize("hasAuthority('ORDER:READ')")
    public ApiSuccessResponse<Page<OrderResponse>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiSuccessResponse.of(orderService.getOrders(page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ORDER:READ')")
    public ApiSuccessResponse<OrderResponse> getOrderById(@PathVariable String id) {
        return ApiSuccessResponse.of(orderService.getOrderById(id));
    }

    @GetMapping("/{id}/histories")
    @PreAuthorize("hasAuthority('ORDER:READ')")
    public ApiSuccessResponse<List<OrderStatusHistoryResponse>> getOrderHistories(@PathVariable String id) {
        return ApiSuccessResponse.of(orderService.getOrderHistories(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ORDER:CREATE')")
    public ResponseEntity<ApiSuccessResponse<OrderResponse>> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiSuccessResponse.of(orderService.createOrder(request)));
    }

    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasAuthority('ORDER:UPDATE')")
    public ApiSuccessResponse<OrderResponse> confirmOrder(@PathVariable String id) {
        return ApiSuccessResponse.of(orderService.confirmOrder(id));
    }

    @PatchMapping("/{id}/pay")
    @PreAuthorize("hasAuthority('ORDER:UPDATE')")
    public ApiSuccessResponse<OrderResponse> payOrder(@PathVariable String id) {
        return ApiSuccessResponse.of(orderService.payOrder(id));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('ORDER:UPDATE')")
    public ApiSuccessResponse<OrderResponse> cancelOrder(@PathVariable String id) {
        return ApiSuccessResponse.of(orderService.cancelOrder(id));
    }
}