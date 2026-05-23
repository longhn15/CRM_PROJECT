package com.crm.retail.modules.order.service;

import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface OrderService {
    OrderResponse createOrder(CreateOrderRequest request);
    Page<OrderResponse> getOrders(int page, int size);
    OrderResponse getOrderById(String id);
    OrderResponse confirmOrder(String id);
    OrderResponse payOrder(String id);
    OrderResponse cancelOrder(String id);
    List<OrderStatusHistoryResponse> getOrderHistories(String id);
}