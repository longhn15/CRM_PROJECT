package com.crm.retail.modules.order.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.exception.ValidationException;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.order.constant.OrderStatus;
import com.crm.retail.modules.order.dto.request.CreateOrderItemRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderItemResponse;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.entity.OrderItem;
import com.crm.retail.modules.order.entity.OrderStatusHistory;
import com.crm.retail.modules.order.repository.OrderItemRepository;
import com.crm.retail.modules.order.repository.OrderRepository;
import com.crm.retail.modules.order.repository.OrderStatusHistoryRepository;
import com.crm.retail.modules.order.service.OrderService;
import com.crm.retail.modules.promotion.dto.request.ValidatePromotionRequest;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import com.crm.retail.modules.promotion.service.PromotionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final OrderItemRepository orderItemRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final PromotionRepository promotionRepository;
    private final PromotionService promotionService;

    @Override
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        Map<String, String> errors = new HashMap<>();

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElse(null);
        if (customer == null) {
            errors.put("customerId", "Customer not found");
        } else if (customer.getStatus() != CustomerStatus.ACTIVE) {
            errors.put("customerId", "Customer is not active");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            errors.put("items", "At least one order item is required");
        }

        List<Product> products = new ArrayList<>();
        if (request.getItems() != null) {
            for (int i = 0; i < request.getItems().size(); i++) {
                CreateOrderItemRequest itemRequest = request.getItems().get(i);
                Product product = productRepository.findById(itemRequest.getProductId()).orElse(null);
                if (product == null) {
                    errors.put("items[" + i + "].productId", "Product not found");
                    continue;
                }
                if (product.getStatus() != com.crm.retail.modules.catalog.constant.ProductStatus.ACTIVE || product.getDeletedAt() != null) {
                    errors.put("items[" + i + "].productId", "Product is not active");
                }
                if (itemRequest.getQuantity() == null || itemRequest.getQuantity() <= 0) {
                    errors.put("items[" + i + "].quantity", "Quantity must be greater than 0");
                }
                products.add(product);
            }
        }

        Promotion promotion = null;
        BigDecimal subtotal = BigDecimal.ZERO;
        if (request.getItems() != null && errors.isEmpty()) {
            for (int i = 0; i < request.getItems().size(); i++) {
                CreateOrderItemRequest itemRequest = request.getItems().get(i);
                Product product = products.get(i);
                BigDecimal lineTotal = product.getSellingPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
                subtotal = subtotal.add(lineTotal);
            }
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (errors.isEmpty() && request.getPromotionCode() != null && !request.getPromotionCode().trim().isEmpty()) {
            promotion = promotionRepository.findByCode(request.getPromotionCode()).orElse(null);
            if (promotion == null) {
                errors.put("promotionCode", "Promotion not found");
            } else {
                var validationRequest = new ValidatePromotionRequest();
                validationRequest.setCode(request.getPromotionCode());
                validationRequest.setSubtotal(subtotal);
                var validationResponse = promotionService.validatePromotion(validationRequest);
                if (!validationResponse.isValid()) {
                    errors.put("promotionCode", validationResponse.getReason());
                } else {
                    discountAmount = validationResponse.getDiscountAmount();
                }
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }

        String currentUserId = SecurityUtils.getCurrentUserId().orElse(null);
        Order order = new Order();
        // ensure id is assigned so that histories referencing order_id can be set
        if (order.getId() == null) {
            order.setId(UUID.randomUUID().toString());
        }
        order.setOrderCode(generateOrderCode());
        order.setCustomerId(customer.getId());
        order.setPromotionId(promotion != null ? promotion.getId() : null);
        order.setStatus(OrderStatus.DRAFT);
        order.setSubtotalAmount(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setDiscountAmount(discountAmount.setScale(2, RoundingMode.HALF_UP));
        order.setTotalAmount(subtotal.subtract(discountAmount).setScale(2, RoundingMode.HALF_UP));
        order.setNote(request.getNote());
        order.setCreatedBy(currentUserId);
        order.setUpdatedBy(currentUserId);

        List<OrderItem> itemsToSave = new ArrayList<>();
        for (int i = 0; i < request.getItems().size(); i++) {
            CreateOrderItemRequest itemRequest = request.getItems().get(i);
            Product product = products.get(i);
            BigDecimal lineTotal = product.getSellingPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            OrderItem item = OrderItem.builder()
                .productId(product.getId())
                .productCode(product.getCode())
                .productName(product.getName())
                .quantity(itemRequest.getQuantity())
                .unitPrice(product.getSellingPrice().setScale(2, RoundingMode.HALF_UP))
                .lineTotal(lineTotal.setScale(2, RoundingMode.HALF_UP))
                .createdBy(currentUserId)
                .build();
            itemsToSave.add(item);
        }

        // persist order first, then create initial history to ensure FK exists
        Order saved = orderRepository.save(order);

        // persist items after order is saved to ensure FK constraint
        for (OrderItem item : itemsToSave) {
            if (item.getId() == null) item.setId(null);
            item.setOrderId(saved.getId());
            item.setOrder(saved);
        }
        var savedItems = orderItemRepository.saveAll(itemsToSave);
        saved.setItems(savedItems);

        OrderStatusHistory history = OrderStatusHistory.builder()
            .orderId(saved.getId())
            .order(saved)
            .status(OrderStatus.DRAFT)
            .note("Order created")
            .createdBy(currentUserId)
            .build();
        orderStatusHistoryRepository.save(history);
        saved.getHistories().add(history);

        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrders(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return orderRepository.findAll(pageable).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(String id) {
        Order order = orderRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));
        return toResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse confirmOrder(String id) {
        Order order = loadOrder(id);
        ensureConfirmable(order);
        order.setStatus(OrderStatus.CONFIRMED);
        addHistory(order, OrderStatus.CONFIRMED, "Order confirmed", currentUserId());
        return toResponse(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse payOrder(String id) {
        Order order = loadOrder(id);
        if (order.getStatus() == OrderStatus.PAID) {
            throw new AppException(ErrorCode.ORDER_ALREADY_PAID);
        }
        if (order.getStatus() != OrderStatus.CONFIRMED) {
            throw new AppException(ErrorCode.ORDER_INVALID_STATE);
        }
        order.setStatus(OrderStatus.PAID);
        addHistory(order, OrderStatus.PAID, "Order paid", currentUserId());
        return toResponse(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(String id) {
        Order order = loadOrder(id);
        if (order.getStatus() == OrderStatus.PAID) {
            throw new AppException(ErrorCode.ORDER_ALREADY_PAID);
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new AppException(ErrorCode.ORDER_ALREADY_CANCELLED);
        }
        if (order.getStatus() != OrderStatus.DRAFT && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new AppException(ErrorCode.ORDER_INVALID_STATE);
        }
        order.setStatus(OrderStatus.CANCELLED);
        addHistory(order, OrderStatus.CANCELLED, "Order cancelled", currentUserId());
        return toResponse(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderStatusHistoryResponse> getOrderHistories(String id) {
        if (!orderRepository.existsById(id)) {
            throw new AppException(ErrorCode.ORDER_NOT_FOUND);
        }
        return orderStatusHistoryRepository.findByOrderIdOrderByCreatedAtAsc(id).stream().map(this::toHistoryResponse).toList();
    }

    private void ensureConfirmable(Order order) {
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new AppException(ErrorCode.ORDER_ALREADY_CANCELLED);
        }
        if (order.getStatus() != OrderStatus.DRAFT) {
            throw new AppException(ErrorCode.ORDER_INVALID_STATE);
        }
    }

    private Order loadOrder(String id) {
        return orderRepository.findById(id).orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));
    }

    private String generateOrderCode() {
        String orderCode;
        do {
            orderCode = "ORD" + System.currentTimeMillis();
        } while (orderRepository.existsByOrderCode(orderCode));
        return orderCode;
    }

    private void addHistory(Order order, OrderStatus status, String note, String createdBy) {
        OrderStatusHistory history = OrderStatusHistory.builder()
            .order(order)
            .orderId(order.getId())
            .status(status)
            .note(note)
            .createdBy(createdBy)
            .build();
        order.getHistories().add(history);
    }

    private String currentUserId() {
        return SecurityUtils.getCurrentUserId().orElse(null);
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems() == null ? List.of() : order.getItems().stream().map(item ->
                OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProductId())
                        .productCode(item.getProductCode())
                        .productName(item.getProductName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .lineTotal(item.getLineTotal())
                        .build()).toList();

        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .customerId(order.getCustomerId())
                .customerCode(order.getCustomer() != null ? order.getCustomer().getCode() : null)
                .customerName(order.getCustomer() != null ? order.getCustomer().getFullName() : null)
                .promotionId(order.getPromotionId())
                .promotionCode(order.getPromotion() != null ? order.getPromotion().getCode() : null)
                .status(order.getStatus())
                .subtotalAmount(order.getSubtotalAmount())
                .discountAmount(order.getDiscountAmount())
                .totalAmount(order.getTotalAmount())
                .note(order.getNote())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .items(itemResponses)
                .build();
    }

    private OrderStatusHistoryResponse toHistoryResponse(OrderStatusHistory history) {
        return OrderStatusHistoryResponse.builder()
                .id(history.getId())
                .status(history.getStatus())
                .note(history.getNote())
                .createdAt(history.getCreatedAt())
                .createdBy(history.getCreatedBy())
                .build();
    }
}