package com.crm.retail.modules.order.mapper;

import com.crm.retail.modules.order.dto.response.OrderItemResponse;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.entity.OrderItem;
import com.crm.retail.modules.order.entity.OrderStatusHistory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface OrderMapper {

    @Mapping(target = "customerId", source = "customer.id")
    @Mapping(target = "customerName", source = "customer.fullName")
    @Mapping(target = "createdByName", source = "createdBy.fullName")
    @Mapping(target = "promotionCode", source = "promotion.promotionCode")
    OrderResponse toOrderResponse(Order order);

    @Mapping(target = "productId", source = "product.id")
    OrderItemResponse toOrderItemResponse(OrderItem item);

    @Mapping(target = "changedByName", source = "changedBy.fullName")
    OrderStatusHistoryResponse toHistoryResponse(OrderStatusHistory history);
}
