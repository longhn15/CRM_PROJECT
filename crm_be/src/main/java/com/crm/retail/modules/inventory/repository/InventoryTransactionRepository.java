package com.crm.retail.modules.inventory.repository;

import com.crm.retail.modules.inventory.entity.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, String>, JpaSpecificationExecutor<InventoryTransaction> {
    List<InventoryTransaction> findByStoreIdAndVariantIdOrderByCreatedAtDesc(String storeId, String variantId);
}
