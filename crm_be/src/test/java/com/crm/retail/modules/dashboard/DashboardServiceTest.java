package com.crm.retail.modules.dashboard;

import com.crm.retail.BaseIntegrationTest;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.entity.Customer;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.dashboard.dto.DashboardSummaryResponse;
import com.crm.retail.modules.dashboard.dto.RevenueDataResponse;
import com.crm.retail.modules.dashboard.dto.TopProductResponse;
import com.crm.retail.modules.dashboard.service.DashboardService;
import com.crm.retail.modules.order.constant.OrderStatus;
import com.crm.retail.modules.order.dto.request.CreateOrderItemRequest;
import com.crm.retail.modules.order.dto.request.CreateOrderRequest;
import com.crm.retail.modules.order.repository.OrderRepository;
import com.crm.retail.modules.order.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@Transactional
class DashboardServiceTest extends BaseIntegrationTest {

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void dashboardSummaryRevenueAndTopProducts_areDerivedFromPaidOrders() {
        Customer customer = customerRepository.save(buildCustomer());
        Product productA = productRepository.save(buildProduct("PROD-A", "Product A", new BigDecimal("100.00")));
        Product productB = productRepository.save(buildProduct("PROD-B", "Product B", new BigDecimal("50.00")));
        Product productC = productRepository.save(buildProduct("PROD-C", "Product C", new BigDecimal("30.00")));

        var paidOrder = orderService.createOrder(CreateOrderRequest.builder()
                .customerId(customer.getId())
                .items(List.of(
                        CreateOrderItemRequest.builder().productId(productA.getId()).quantity(2).build(),
                        CreateOrderItemRequest.builder().productId(productB.getId()).quantity(1).build()
                ))
                .build());
        orderService.confirmOrder(paidOrder.getId());
        orderService.payOrder(paidOrder.getId());

        var draftOrder = orderService.createOrder(CreateOrderRequest.builder()
                .customerId(customer.getId())
                .items(List.of(CreateOrderItemRequest.builder().productId(productC.getId()).quantity(3).build()))
                .build());
        orderService.confirmOrder(draftOrder.getId());

        DashboardSummaryResponse summary = dashboardService.getSummary();
        assertThat(summary.getTotalCustomers()).isEqualTo(1);
        assertThat(summary.getActiveProducts()).isEqualTo(3);
        assertThat(summary.getTotalOrders()).isEqualTo(2);
        assertThat(summary.getOrdersToday()).isEqualTo(2);
        assertThat(summary.getRevenueToday()).isEqualByComparingTo("250.00");

        List<RevenueDataResponse> revenue = dashboardService.getRevenueLastDays(7);
        assertThat(revenue).hasSize(7);
        assertThat(revenue.get(revenue.size() - 1).getRevenue()).isEqualByComparingTo("250.00");
        assertThat(revenue.stream().limit(6).allMatch(item -> item.getRevenue().compareTo(BigDecimal.ZERO) == 0)).isTrue();

        List<TopProductResponse> topProducts = dashboardService.getTopProducts(5);
        assertThat(topProducts).hasSize(2);
        assertThat(topProducts.get(0).getProductId()).isEqualTo(productA.getId());
        assertThat(topProducts.get(0).getQuantitySold()).isEqualTo(2);
        assertThat(topProducts.get(0).getRevenue()).isEqualByComparingTo("200.00");
        assertThat(topProducts).noneMatch(item -> item.getProductId().equals(productC.getId()));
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

    private Product buildProduct(String code, String name, BigDecimal price) {
        Product product = new Product();
        product.setCode(code + UUID.randomUUID().toString().substring(0, 6));
        product.setName(name);
        product.setSellingPrice(price);
        product.setCostPrice(price.divide(new BigDecimal("2")));
        product.setStockQuantity(100);
        product.setStatus(ProductStatus.ACTIVE);
        return product;
    }
}