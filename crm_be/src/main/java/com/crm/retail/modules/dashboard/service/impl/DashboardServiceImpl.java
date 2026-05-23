package com.crm.retail.modules.dashboard.service.impl;

import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.repository.ProductRepository;
import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.repository.CustomerRepository;
import com.crm.retail.modules.dashboard.dto.DashboardSummaryResponse;
import com.crm.retail.modules.dashboard.dto.RevenueDataResponse;
import com.crm.retail.modules.dashboard.dto.TopProductResponse;
import com.crm.retail.modules.dashboard.service.DashboardService;
import com.crm.retail.modules.order.constant.OrderStatus;
import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.entity.OrderItem;
import com.crm.retail.modules.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime startOfTomorrow = today.plusDays(1).atStartOfDay();

        BigDecimal revenueToday = orderRepository
                .findByStatusAndUpdatedAtGreaterThanEqualAndUpdatedAtLessThan(OrderStatus.PAID, startOfToday, startOfTomorrow)
                .stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        return DashboardSummaryResponse.builder()
                .totalCustomers(customerRepository.countByStatus(CustomerStatus.ACTIVE))
                .activeProducts(productRepository.countByStatusAndDeletedAtIsNull(ProductStatus.ACTIVE))
                .totalOrders(orderRepository.count())
                .ordersToday(orderRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(startOfToday, startOfTomorrow))
                .revenueToday(revenueToday)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RevenueDataResponse> getRevenueLastDays(int days) {
        int safeDays = Math.max(days, 1);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(safeDays - 1L);
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = today.plusDays(1).atStartOfDay();

        Map<LocalDate, BigDecimal> revenueByDate = new HashMap<>();
        for (Order order : orderRepository.findByStatusAndUpdatedAtGreaterThanEqualAndUpdatedAtLessThan(OrderStatus.PAID, startDateTime, endDateTime)) {
            LocalDate orderDate = order.getUpdatedAt() != null ? order.getUpdatedAt().toLocalDate() : order.getCreatedAt().toLocalDate();
            revenueByDate.merge(orderDate, order.getTotalAmount(), BigDecimal::add);
        }

        List<RevenueDataResponse> result = new ArrayList<>();
        LocalDate current = startDate;
        while (!current.isAfter(today)) {
            result.add(RevenueDataResponse.builder()
                    .date(current)
                    .revenue(revenueByDate.getOrDefault(current, BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP))
                    .build());
            current = current.plusDays(1);
        }
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TopProductResponse> getTopProducts(int limit) {
        int safeLimit = Math.max(limit, 1);
        Map<String, TopProductAccumulator> accumulatorMap = new HashMap<>();

        for (Order order : orderRepository.findByStatus(OrderStatus.PAID)) {
            for (OrderItem item : order.getItems()) {
                TopProductAccumulator accumulator = accumulatorMap.computeIfAbsent(item.getProductId(), key -> new TopProductAccumulator(
                        item.getProductId(),
                        item.getProductCode(),
                        item.getProductName()
                ));
                accumulator.quantitySold += item.getQuantity() != null ? item.getQuantity() : 0;
                accumulator.revenue = accumulator.revenue.add(item.getLineTotal() != null ? item.getLineTotal() : BigDecimal.ZERO);
            }
        }

        return accumulatorMap.values().stream()
                .sorted(Comparator.comparingLong(TopProductAccumulator::quantitySold).reversed()
                        .thenComparing(TopProductAccumulator::revenue, Comparator.reverseOrder())
                        .thenComparing(TopProductAccumulator::productName, Comparator.nullsLast(String::compareToIgnoreCase)))
                .limit(safeLimit)
                .map(accumulator -> TopProductResponse.builder()
                        .productId(accumulator.productId)
                        .productCode(accumulator.productCode)
                        .productName(accumulator.productName)
                        .quantitySold(accumulator.quantitySold)
                        .revenue(accumulator.revenue.setScale(2, RoundingMode.HALF_UP))
                        .build())
                .toList();
    }

    private static final class TopProductAccumulator {
        private final String productId;
        private final String productCode;
        private final String productName;
        private long quantitySold;
        private BigDecimal revenue = BigDecimal.ZERO;

        private TopProductAccumulator(String productId, String productCode, String productName) {
            this.productId = productId;
            this.productCode = productCode;
            this.productName = productName;
        }

        private String productName() {
            return productName;
        }

        private long quantitySold() {
            return quantitySold;
        }

        private BigDecimal revenue() {
            return revenue;
        }
    }
}