package com.crm.retail.modules.order.service.impl;

import com.crm.retail.common.constant.OrderStatus;
import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.common.util.CodeGenerator;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.order.dto.request.CancelOrderRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.dto.response.OrderStatusHistoryResponse;
import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.entity.OrderItem;
import com.crm.retail.modules.order.entity.OrderStatusHistory;
import com.crm.retail.modules.order.mapper.OrderMapper;
import com.crm.retail.modules.order.repository.OrderRepository;
import com.crm.retail.modules.order.repository.OrderStatusHistoryRepository;
import com.crm.retail.modules.order.service.OrderService;
import com.crm.retail.modules.product.entity.Product;
import com.crm.retail.modules.product.repository.ProductRepository;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import com.crm.retail.modules.promotion.service.impl.PromotionServiceImpl;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import com.crm.retail.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderServiceImpl.class);

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final PromotionRepository promotionRepository;
    private final UserRepository userRepository;
    private final PromotionServiceImpl promotionServiceImpl;
    private final OrderMapper orderMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getAll(String status, Pageable pageable) {
        Page<OrderResponse> page = orderRepository
                .findAllByStatus(status, pageable)
                .map(o -> orderMapper.toOrderResponse(o));
        return PageResponse.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getById(Long id) {
        return orderMapper.toOrderResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getByCustomer(Long customerId, Pageable pageable) {
        Page<OrderResponse> page = orderRepository
                .findByCustomer_IdOrderByCreatedAtDesc(customerId, pageable)
                .map(orderMapper::toOrderResponse);
        return PageResponse.from(page);
    }

    @Override
    @Transactional
    public OrderResponse create(CreateOrderRequest request) {
        Long currentUserId = SecurityUtils.getCurrentUserId();

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", request.getCustomerId()));
        if (!"ACTIVE".equals(customer.getStatus())) {
            throw new BusinessException("Customer is not active");
        }

        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", currentUserId));

        // Build order items and calculate subtotal
        List<OrderItem> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (var itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product", itemReq.getProductId()));
            if (!"ACTIVE".equals(product.getStatus())) {
                throw new BusinessException("Product is not active: " + product.getName());
            }

            // Snapshot price at order creation time (roadmap rule)
            BigDecimal unitPrice = product.getSellingPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            OrderItem item = OrderItem.builder()
                    .product(product)
                    .productName(product.getName())
                    .sku(product.getSku())
                    .quantity(itemReq.getQuantity())
                    .unitPrice(unitPrice)
                    .lineTotal(lineTotal)
                    .build();
            items.add(item);
            subtotal = subtotal.add(lineTotal);
        }

        // Apply promotion if provided
        BigDecimal discountAmount = BigDecimal.ZERO;
        Promotion appliedPromotion = null;

        if (StringUtils.hasText(request.getPromotionCode())) {
            Promotion promotion = promotionRepository.findValidPromotion(
                    request.getPromotionCode(), LocalDateTime.now(), subtotal)
                    .orElseThrow(() -> new BusinessException("Promotion is not valid or minimum order not met"));
            discountAmount = promotionServiceImpl.calculateDiscount(promotion, subtotal);
            appliedPromotion = promotion;
        }

        BigDecimal totalAmount = subtotal.subtract(discountAmount);

        Order order = Order.builder()
                .orderCode(CodeGenerator.generate("ORD"))
                .customer(customer)
                .createdBy(creator)
                .promotion(appliedPromotion)
                .status(OrderStatus.DRAFT)
                .subtotalAmount(subtotal)
                .discountAmount(discountAmount)
                .totalAmount(totalAmount)
                .note(request.getNote())
                .build();

        // Set bi-directional reference on items
        items.forEach(item -> item.setOrder(order));
        order.getItems().addAll(items);

        Order saved = orderRepository.save(order);

        // Record initial history
        saveHistory(saved, null, OrderStatus.DRAFT, creator, "Order created");
        logger.info("Order created: {}", saved.getOrderCode());

        return orderMapper.toOrderResponse(saved);
    }

    @Override
    @Transactional
    public OrderResponse confirm(Long id) {
        Order order = findById(id);
        if (order.getStatus() != OrderStatus.DRAFT) {
            throw new BusinessException("Order can only be confirmed from DRAFT status");
        }

        User actor = getActor();
        order.setStatus(OrderStatus.CONFIRMED);
        saveHistory(order, "DRAFT", OrderStatus.CONFIRMED, actor, "Order confirmed");
        return orderMapper.toOrderResponse(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse pay(Long id) {
        Order order = findById(id);
        if (order.getStatus() != OrderStatus.CONFIRMED) {
            throw new BusinessException("Order can only be paid from CONFIRMED status");
        }

        User actor = getActor();
        order.setStatus(OrderStatus.PAID);
        saveHistory(order, "CONFIRMED", OrderStatus.PAID, actor, "Order paid");
        return orderMapper.toOrderResponse(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse cancel(Long id, CancelOrderRequest request) {
        Order order = findById(id);
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.PAID) {
            throw new BusinessException("Cannot cancel a " + order.getStatus() + " order");
        }

        String prevStatus = order.getStatus().name();
        User actor = getActor();
        order.setStatus(OrderStatus.CANCELLED);
        saveHistory(order, prevStatus, OrderStatus.CANCELLED, actor,
                request.getReason() != null ? request.getReason() : "Order cancelled");
        return orderMapper.toOrderResponse(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderStatusHistoryResponse> getHistories(Long id) {
        findById(id); // validate existence
        return historyRepository.findByOrder_IdOrderByChangedAtAsc(id).stream()
                .map(orderMapper::toHistoryResponse)
                .collect(Collectors.toList());
    }

    private void saveHistory(Order order, String from, OrderStatus to, User actor, String reason) {
        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .fromStatus(from)
                .toStatus(to.name())
                .changedBy(actor)
                .reason(reason)
                .build();
        historyRepository.save(history);
    }

    private Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));
    }

    private User getActor() {
        Long userId = SecurityUtils.getCurrentUserId();
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }
}
