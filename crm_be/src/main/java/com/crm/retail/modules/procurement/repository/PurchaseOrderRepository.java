package com.crm.retail.modules.procurement.repository;

import com.crm.retail.modules.procurement.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, String>, JpaSpecificationExecutor<PurchaseOrder> {
    
    boolean existsByCode(String code);

    @Query("SELECT COUNT(po) FROM PurchaseOrder po WHERE po.orderDate = :date")
    long countByOrderDate(@Param("date") LocalDate date);

    Optional<PurchaseOrder> findByCode(String code);
}
