package com.crm.retail.modules.order.service;

import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.order.dto.request.CancelOrderRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {
    PageResponse<OrderResponse> getAll(String status, Pageable pageable);
    OrderResponse getById(Long id);
    PageResponse<OrderResponse> getByCustomer(Long customerId, Pageable pageable);
    OrderResponse create(CreateOrderRequest request);
    OrderResponse confirm(Long id);
    OrderResponse pay(Long id);
    OrderResponse cancel(Long id, CancelOrderRequest request);
    List<OrderStatusHistoryResponse> getHistories(Long id);
}
