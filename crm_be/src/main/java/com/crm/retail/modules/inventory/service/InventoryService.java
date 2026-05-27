package com.crm.retail.modules.inventory.service;

import com.crm.retail.modules.inventory.constant.InventoryRefType;
import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import com.crm.retail.modules.inventory.dto.response.InventoryResponse;
import com.crm.retail.modules.inventory.dto.response.InventoryTransactionResponse;
import org.springframework.data.domain.Page;

import java.time.LocalDate;
import java.util.List;

public interface InventoryService {
    void addStock(
            String storeId,
            String variantId,
            String batchCode,
            LocalDate expiryDate,
            int qty,
            String refId,
            InventoryRefType refType,
            InventoryTransactionType transactionType,
            String operatorId);

    List<InventoryResponse> getAllInventories(
            com.crm.retail.modules.inventory.dto.request.InventorySearchRequest request);

    Page<InventoryTransactionResponse> getInventoryTransactions(
            com.crm.retail.modules.inventory.dto.request.InventoryTransactionSearchRequest request);
}
