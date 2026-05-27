package com.crm.retail.modules.inventory.service.impl;

import com.crm.retail.modules.inventory.constant.InventoryRefType;
import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import com.crm.retail.modules.inventory.dto.response.InventoryResponse;
import com.crm.retail.modules.inventory.dto.response.InventoryTransactionResponse;
import com.crm.retail.modules.inventory.entity.Inventory;
import com.crm.retail.modules.inventory.entity.InventoryTransaction;
import com.crm.retail.modules.inventory.repository.InventoryRepository;
import com.crm.retail.modules.inventory.repository.InventoryTransactionRepository;
import com.crm.retail.modules.inventory.service.InventoryService;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final ProductVariantRepository productVariantRepository;
    private final com.crm.retail.modules.warehouse.repository.GoodsReceiptItemRepository goodsReceiptItemRepository;
    private final com.crm.retail.modules.inventory.mapper.InventoryMapper inventoryMapper;
    private final com.crm.retail.modules.inventory.mapper.InventoryTransactionMapper transactionMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void addStock(
            String storeId,
            String variantId,
            String batchCode,
            LocalDate expiryDate,
            int qty,
            String refId,
            InventoryRefType refType,
            InventoryTransactionType transactionType,
            String operatorId) {

        // 1. Fallback for Null Expiry Date to avoid MySQL unique key null constraints
        LocalDate finalExpiryDate = expiryDate != null ? expiryDate : LocalDate.of(9999, 12, 31);
        String finalBatchCode = batchCode != null && !batchCode.trim().isEmpty() ? batchCode.trim() : "N/A";

        // 2. Perform concurrent-safe Atomic native query Upsert
        String uuid = UUID.randomUUID().toString();
        inventoryRepository.upsertStock(uuid, storeId, variantId, finalBatchCode, finalExpiryDate, qty);

        // 3. Log into the ledger log (Inventory Transaction Audit Log)
        InventoryTransaction tx = InventoryTransaction.builder()
                .storeId(storeId)
                .variantId(variantId)
                .transactionType(transactionType)
                .refType(refType)
                .refId(refId)
                .qtyChange(qty)
                .batchCode(finalBatchCode)
                .createdBy(operatorId)
                .build();

        transactionRepository.save(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryResponse> getAllInventories(
            com.crm.retail.modules.inventory.dto.request.InventorySearchRequest request) {

        String storeId = request.getStoreId();
        String keyword = request.getKeyword();
        String expiryFilter = request.getExpiryFilter();
        String stockFilter = request.getStockFilter();

        // 1. Build Specification with Eager Fetch
        org.springframework.data.jpa.domain.Specification<Inventory> spec = 
                org.springframework.data.jpa.domain.Specification.where(
                        com.crm.retail.modules.inventory.specification.InventorySpecification.fetchVariantProductAndUnit()
                );

        if (storeId != null && !storeId.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventorySpecification.hasStoreId(storeId));
        }

        if (expiryFilter != null && !expiryFilter.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventorySpecification.hasExpiryFilter(expiryFilter));
        }

        if (stockFilter != null && !stockFilter.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventorySpecification.hasStockFilter(stockFilter));
        }

        if (keyword != null && !keyword.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventorySpecification.hasKeyword(keyword));
        }

        // 2. Query from DB using Specifications
        List<Inventory> list = inventoryRepository.findAll(spec);
        if (list.isEmpty()) {
            return List.of();
        }

        // Batch aggregate completed receipt item groups in a single database call (solving N+1 Query)
        List<String> storeIds = list.stream().map(Inventory::getStoreId).distinct().toList();
        List<String> variantIds = list.stream().map(Inventory::getVariantId).distinct().toList();

        // 2.1 Fetch Batch cost aggregations
        List<Object[]> costGroups = goodsReceiptItemRepository.findCompletedItemGroups(storeIds, variantIds);
        java.util.Map<String, java.math.BigDecimal> avgCostMap = new java.util.HashMap<>();
        for (Object[] row : costGroups) {
            String storeIdKey = (String) row[0];
            String variantIdKey = (String) row[1];
            String batchCodeKey = (String) row[2];
            Number totalQtyVal = (Number) row[3];
            java.math.BigDecimal sumCostVal = (java.math.BigDecimal) row[4];

            if (totalQtyVal != null && totalQtyVal.longValue() > 0 && sumCostVal != null) {
                java.math.BigDecimal avgCost = sumCostVal.divide(
                        java.math.BigDecimal.valueOf(totalQtyVal.longValue()), 2, java.math.RoundingMode.HALF_UP
                );
                String mapKey = storeIdKey + "_" + variantIdKey + "_" + batchCodeKey;
                avgCostMap.put(mapKey, avgCost);
            }
        }

        // 3. Map list to InventoryResponse using MapStruct InventoryMapper
        return list.stream()
                .map(inv -> {
                    InventoryResponse response = inventoryMapper.toResponse(inv);
                    
                    var matchedVariant = inv.getVariant();
                    String sku = matchedVariant != null ? matchedVariant.getSku() : "N/A";
                    String variantName = matchedVariant != null ? matchedVariant.getName() : "Sản phẩm không rõ";
                    String unitName = (matchedVariant != null && matchedVariant.getProduct() != null && matchedVariant.getProduct().getUnit() != null)
                            ? matchedVariant.getProduct().getUnit().getName() 
                            : "Cái";

                    response.setSku(sku);
                    response.setVariantName(variantName);
                    response.setUnitName(unitName);
                    
                    // Directly fetch store name from eagerly joined store entity (Solving N+1 Query!)
                    var matchedStore = inv.getStore();
                    String storeName = matchedStore != null ? matchedStore.getName() : "Cửa hàng không rõ";
                    response.setStoreName(storeName);
                    
                    // Retrieve pre-calculated cost from the in-memory map
                    String mapKey = inv.getStoreId() + "_" + inv.getVariantId() + "_" + inv.getBatchCode();
                    java.math.BigDecimal averageCost = avgCostMap.getOrDefault(mapKey, java.math.BigDecimal.ZERO);
                    java.math.BigDecimal estimatedValue = averageCost.multiply(java.math.BigDecimal.valueOf(inv.getOnHandQty()));
                    
                    response.setAverageCost(averageCost);
                    response.setEstimatedValue(estimatedValue);
                    
                    return response;
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<InventoryTransactionResponse> getInventoryTransactions(
            com.crm.retail.modules.inventory.dto.request.InventoryTransactionSearchRequest request) {

        String storeId = request.getStoreId();
        String variantId = request.getVariantId();
        String keyword = request.getKeyword();
        int page = request.getPage() > 0 ? request.getPage() : 1;
        int size = request.getSize() > 0 ? request.getSize() : 10;

        // Parse types and dates
        com.crm.retail.modules.inventory.constant.InventoryTransactionType txType = null;
        if (request.getTransactionType() != null && !request.getTransactionType().trim().isEmpty()) {
            try {
                txType = com.crm.retail.modules.inventory.constant.InventoryTransactionType.valueOf(request.getTransactionType().trim().toUpperCase());
            } catch (Exception e) {
                // Ignore parse errors
            }
        }

        LocalDate start = null;
        if (request.getStartDate() != null && !request.getStartDate().trim().isEmpty()) {
            try {
                start = LocalDate.parse(request.getStartDate().trim());
            } catch (Exception e) {
                // Ignore parse errors
            }
        }

        LocalDate end = null;
        if (request.getEndDate() != null && !request.getEndDate().trim().isEmpty()) {
            try {
                end = LocalDate.parse(request.getEndDate().trim());
            } catch (Exception e) {
                // Ignore parse errors
            }
        }

        // Build Specification with Eager Fetch
        org.springframework.data.jpa.domain.Specification<InventoryTransaction> spec = 
                org.springframework.data.jpa.domain.Specification.where(
                        com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.fetchVariantProductAndUnit()
                );

        if (storeId != null && !storeId.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.hasStoreId(storeId));
        }

        if (variantId != null && !variantId.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.hasVariantId(variantId));
        }

        if (txType != null) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.hasTransactionType(txType));
        }

        if (start != null || end != null) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.isBetweenDates(start, end));
        }

        if (keyword != null && !keyword.trim().isEmpty()) {
            spec = spec.and(com.crm.retail.modules.inventory.specification.InventoryTransactionSpecification.hasKeyword(keyword));
        }

        // Perform Specification query with sorting and pagination at DB level
        Pageable pageable = PageRequest.of(page - 1, size, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
        Page<InventoryTransaction> dbPage = transactionRepository.findAll(spec, pageable);

        // Map content using MapStruct transactionMapper
        List<InventoryTransactionResponse> mappedContent = dbPage.getContent().stream()
                .map(tx -> {
                    InventoryTransactionResponse response = transactionMapper.toResponse(tx);
                    
                    var matchedVariant = tx.getVariant();
                    String sku = matchedVariant != null ? matchedVariant.getSku() : "N/A";
                    String variantName = matchedVariant != null ? matchedVariant.getName() : "Sản phẩm không rõ";
                    String unitName = (matchedVariant != null && matchedVariant.getProduct() != null && matchedVariant.getProduct().getUnit() != null)
                            ? matchedVariant.getProduct().getUnit().getName() 
                            : "Cái";

                    response.setSku(sku);
                    response.setVariantName(variantName);
                    response.setUnitName(unitName);
                    return response;
                })
                .toList();

        return new PageImpl<>(mappedContent, pageable, dbPage.getTotalElements());
    }

    private java.math.BigDecimal calculateWeightedAverageCost(String storeId, String variantId, String batchCode) {
        var grItems = goodsReceiptItemRepository.findCompletedItemsByStoreIdAndVariantIdAndBatchCode(storeId, variantId, batchCode);
        if (grItems == null || grItems.isEmpty()) {
            return java.math.BigDecimal.ZERO;
        }
        
        long totalQty = 0;
        java.math.BigDecimal totalCostVal = java.math.BigDecimal.ZERO;
        for (var item : grItems) {
            if (item.getActualQty() != null && item.getActualQty() > 0) {
                totalQty += item.getActualQty();
                totalCostVal = totalCostVal.add(item.getUnitCost().multiply(java.math.BigDecimal.valueOf(item.getActualQty())));
            }
        }
        if (totalQty > 0) {
            return totalCostVal.divide(java.math.BigDecimal.valueOf(totalQty), 2, java.math.RoundingMode.HALF_UP);
        }
        return java.math.BigDecimal.ZERO;
    }
}
