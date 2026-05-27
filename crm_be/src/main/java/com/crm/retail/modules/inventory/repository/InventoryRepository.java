package com.crm.retail.modules.inventory.repository;

import com.crm.retail.modules.inventory.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, String>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<Inventory> {

    Optional<Inventory> findByStoreIdAndVariantIdAndBatchCodeAndExpiryDate(
            String storeId, String variantId, String batchCode, LocalDate expiryDate);

    @Modifying
    @Query(value = "INSERT INTO inventories (id, store_id, variant_id, batch_code, expiry_date, on_hand_qty, reserved_qty) " +
            "VALUES (:id, :storeId, :variantId, :batchCode, :expiryDate, :qty, 0) " +
            "ON DUPLICATE KEY UPDATE on_hand_qty = on_hand_qty + :qty", nativeQuery = true)
    int upsertStock(
            @Param("id") String id,
            @Param("storeId") String storeId,
            @Param("variantId") String variantId,
            @Param("batchCode") String batchCode,
            @Param("expiryDate") LocalDate expiryDate,
            @Param("qty") int qty);
}
