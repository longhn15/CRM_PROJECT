package com.crm.retail.modules.warehouse.repository;

import com.crm.retail.modules.warehouse.entity.GoodsReceipt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface GoodsReceiptRepository extends JpaRepository<GoodsReceipt, String>, JpaSpecificationExecutor<GoodsReceipt> {
    Optional<GoodsReceipt> findByCode(String code);
    boolean existsByCode(String code);
}
