package com.crm.retail.modules.order.repository;

import com.crm.retail.modules.order.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByCustomer_IdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE " +
           "(:status IS NULL OR o.status = :status) " +
           "ORDER BY o.createdAt DESC")
    Page<Order> findAllByStatus(@Param("status") String status, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE o.status = 'PAID' AND o.createdAt BETWEEN :from AND :to")
    List<Order> findPaidOrdersBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    long countByStatus(String status);
}
