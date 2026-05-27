package com.crm.retail.modules.warehouse.repository;

import com.crm.retail.modules.warehouse.entity.GoodsReceiptItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoodsReceiptItemRepository extends JpaRepository<GoodsReceiptItem, String> {
    List<GoodsReceiptItem> findByGoodsReceiptId(String goodsReceiptId);

    @org.springframework.data.jpa.repository.Query("SELECT gri.goodsReceipt.storeId, gri.variantId, gri.batchCode, SUM(gri.actualQty), SUM(gri.unitCost * gri.actualQty) " +
           "FROM GoodsReceiptItem gri " +
           "WHERE gri.goodsReceipt.storeId IN :storeIds AND gri.variantId IN :variantIds " +
           "AND gri.goodsReceipt.status = com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus.COMPLETED " +
           "GROUP BY gri.goodsReceipt.storeId, gri.variantId, gri.batchCode")
    List<Object[]> findCompletedItemGroups(
            @org.springframework.data.repository.query.Param("storeIds") List<String> storeIds,
            @org.springframework.data.repository.query.Param("variantIds") List<String> variantIds);

    @org.springframework.data.jpa.repository.Query("SELECT gri FROM GoodsReceiptItem gri WHERE gri.goodsReceipt.storeId = :storeId AND gri.variantId = :variantId AND gri.batchCode = :batchCode AND gri.goodsReceipt.status = com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus.COMPLETED")
    List<GoodsReceiptItem> findCompletedItemsByStoreIdAndVariantIdAndBatchCode(
            @org.springframework.data.repository.query.Param("storeId") String storeId,
            @org.springframework.data.repository.query.Param("variantId") String variantId,
            @org.springframework.data.repository.query.Param("batchCode") String batchCode);
}
