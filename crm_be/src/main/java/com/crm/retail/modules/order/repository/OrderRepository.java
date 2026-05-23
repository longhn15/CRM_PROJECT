package com.crm.retail.modules.order.repository;

import com.crm.retail.modules.order.entity.Order;
import com.crm.retail.modules.order.constant.OrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {

    boolean existsByOrderCode(String orderCode);

    Optional<Order> findByOrderCode(String orderCode);

    @Override
    @EntityGraph(attributePaths = {"customer", "promotion", "items", "items.product"})
    Optional<Order> findById(String id);

    @Override
    @EntityGraph(attributePaths = {"customer", "promotion", "items", "items.product"})
    Page<Order> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"items", "items.product"})
    List<Order> findByStatus(OrderStatus status);

    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(LocalDateTime start, LocalDateTime end);

    List<Order> findByStatusAndUpdatedAtGreaterThanEqualAndUpdatedAtLessThan(OrderStatus status, LocalDateTime start, LocalDateTime end);
}