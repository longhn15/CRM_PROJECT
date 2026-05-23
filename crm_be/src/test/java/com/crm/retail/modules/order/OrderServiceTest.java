package com.crm.retail.modules.order;

import com.crm.retail.BaseIntegrationTest;
import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.order.constant.OrderStatus;
import com.crm.retail.modules.order.dto.request.CreateOrderItemRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.dto.response.OrderResponse;
import com.crm.retail.modules.order.repository.OrderRepository;
import com.crm.retail.modules.order.repository.OrderStatusHistoryRepository;
import com.crm.retail.modules.order.service.OrderService;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.entity.PromotionType;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

@Transactional
public class OrderServiceTest extends BaseIntegrationTest {

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderStatusHistoryRepository orderStatusHistoryRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PromotionRepository promotionRepository;

    @Test
    void createOrder_appliesPromotionAndSnapshotsPrice() {
        Customer customer = customerRepository.save(buildCustomer());
        Product product = productRepository.save(buildProduct("PROD"));
        Promotion promotion = promotionRepository.save(buildPromotion("PROMO10", PromotionType.FIXED, new BigDecimal("10")));

        OrderResponse response = orderService.createOrder(CreateOrderRequest.builder()
                .customerId(customer.getId())
                .promotionCode(promotion.getCode())
                .note("First order")
                .items(List.of(CreateOrderItemRequest.builder()
                        .productId(product.getId())
                        .quantity(2)
                        .build()))
                .build());

        assertThat(response.getId()).isNotBlank();
        assertThat(response.getStatus()).isEqualTo(OrderStatus.DRAFT);
        assertThat(response.getSubtotalAmount()).isEqualByComparingTo(new BigDecimal("200.00"));
        assertThat(response.getDiscountAmount()).isEqualByComparingTo(new BigDecimal("10.00"));
        assertThat(response.getTotalAmount()).isEqualByComparingTo(new BigDecimal("190.00"));
        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getUnitPrice()).isEqualByComparingTo(new BigDecimal("100.00"));
        assertThat(response.getItems().get(0).getLineTotal()).isEqualByComparingTo(new BigDecimal("200.00"));
        assertThat(orderStatusHistoryRepository.findByOrderIdOrderByCreatedAtAsc(response.getId())).hasSize(1);
    }

    @Test
    void confirmPayCancel_flowRespectsStateRules() {
        Customer customer = customerRepository.save(buildCustomer());
        Product product = productRepository.save(buildProduct("PROD2"));

        OrderResponse created = orderService.createOrder(CreateOrderRequest.builder()
                .customerId(customer.getId())
                .items(List.of(CreateOrderItemRequest.builder()
                        .productId(product.getId())
                        .quantity(1)
                        .build()))
                .build());

        OrderResponse confirmed = orderService.confirmOrder(created.getId());
        assertThat(confirmed.getStatus()).isEqualTo(OrderStatus.CONFIRMED);

        OrderResponse paid = orderService.payOrder(created.getId());
        assertThat(paid.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(orderStatusHistoryRepository.findByOrderIdOrderByCreatedAtAsc(created.getId())).hasSize(3);

        Throwable thrown = catchThrowable(() -> orderService.cancelOrder(created.getId()));
        assertThat(thrown).isInstanceOf(AppException.class);
        assertThat(((AppException) thrown).getErrorCode()).isEqualTo(ErrorCode.ORDER_ALREADY_PAID);
    }

    private Customer buildCustomer() {
        Customer customer = new Customer();
        customer.setCode("CUS" + UUID.randomUUID().toString().substring(0, 8));
        customer.setFullName("Nguyen Van A");
        customer.setPhone("09" + String.format("%08d", Math.abs(UUID.randomUUID().hashCode()) % 100000000));
        customer.setEmail(UUID.randomUUID() + "@example.com");
        customer.setStatus(CustomerStatus.ACTIVE);
        return customer;
    }

    private Product buildProduct(String prefix) {
        Product product = new Product();
        product.setCode(prefix + UUID.randomUUID().toString().substring(0, 6));
        product.setName(prefix + " Product");
        product.setSellingPrice(new BigDecimal("100.00"));
        product.setCostPrice(new BigDecimal("60.00"));
        product.setStockQuantity(10);
        product.setStatus(ProductStatus.ACTIVE);
        return product;
    }

    private Promotion buildPromotion(String code, PromotionType type, BigDecimal value) {
        Promotion promotion = new Promotion();
        promotion.setCode(code + UUID.randomUUID().toString().substring(0, 6));
        promotion.setName(code);
        promotion.setType(type);
        promotion.setValue(value);
        promotion.setActive(true);
        return promotion;
    }
}