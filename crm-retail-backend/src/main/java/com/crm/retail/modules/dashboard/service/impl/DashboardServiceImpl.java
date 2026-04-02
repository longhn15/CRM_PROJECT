package com.crm.retail.modules.dashboard.service.impl;

import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.dashboard.dto.*;
import com.crm.retail.modules.dashboard.service.DashboardService;
import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.repository.OrderRepository;
import com.crm.retail.modules.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final EntityManager entityManager;

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(23, 59, 59);

        long totalCustomers = customerRepository.count();
        long totalActiveProducts = productRepository.searchProducts(null, null, "ACTIVE",
                org.springframework.data.domain.Pageable.unpaged()).getTotalElements();
        long totalOrders = orderRepository.count();

        List<Order> todayPaidOrders = orderRepository.findPaidOrdersBetween(todayStart, todayEnd);
        long todayOrders = orderRepository.findPaidOrdersBetween(todayStart, todayEnd).size();
        BigDecimal todayRevenue = todayPaidOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardSummaryResponse.builder()
                .totalCustomers(totalCustomers)
                .totalActiveProducts(totalActiveProducts)
                .totalOrders(totalOrders)
                .todayOrders(todayOrders)
                .todayRevenue(todayRevenue)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RevenueDataResponse> getRevenue(LocalDate from, LocalDate to) {
        List<Order> paidOrders = orderRepository.findPaidOrdersBetween(
                from.atStartOfDay(), to.atTime(23, 59, 59));

        // Group orders by date
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        Map<String, List<Order>> grouped = paidOrders.stream()
                .collect(Collectors.groupingBy(o -> o.getCreatedAt().format(formatter)));

        return grouped.entrySet().stream()
                .map(e -> RevenueDataResponse.builder()
                        .date(e.getKey())
                        .revenue(e.getValue().stream().map(Order::getTotalAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add))
                        .orderCount(e.getValue().size())
                        .build())
                .sorted(Comparator.comparing(RevenueDataResponse::getDate))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<TopProductResponse> getTopProducts() {
        List<Object[]> results = entityManager.createQuery(
                "SELECT oi.product.id, oi.productName, oi.sku, " +
                "SUM(oi.quantity), SUM(oi.lineTotal) " +
                "FROM OrderItem oi JOIN oi.order o " +
                "WHERE o.status = 'PAID' " +
                "GROUP BY oi.product.id, oi.productName, oi.sku " +
                "ORDER BY SUM(oi.quantity) DESC"
        ).setMaxResults(5).getResultList();

        return results.stream()
                .map(r -> new TopProductResponse(
                        (Long) r[0], (String) r[1], (String) r[2],
                        (Long) r[3], (BigDecimal) r[4]))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<TopCustomerResponse> getTopCustomers() {
        List<Object[]> results = entityManager.createQuery(
                "SELECT o.customer.id, o.customer.fullName, o.customer.customerCode, " +
                "COUNT(o.id), SUM(o.totalAmount) " +
                "FROM Order o WHERE o.status = 'PAID' " +
                "GROUP BY o.customer.id, o.customer.fullName, o.customer.customerCode " +
                "ORDER BY SUM(o.totalAmount) DESC"
        ).setMaxResults(5).getResultList();

        return results.stream()
                .map(r -> new TopCustomerResponse(
                        (Long) r[0], (String) r[1], (String) r[2],
                        (Long) r[3], (BigDecimal) r[4]))
                .collect(Collectors.toList());
    }
}
