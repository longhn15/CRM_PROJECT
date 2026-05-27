package com.crm.retail.modules.inventory.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.inventory.dto.response.InventoryResponse;
import com.crm.retail.modules.inventory.dto.response.InventoryTransactionResponse;
import com.crm.retail.modules.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventories")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<List<InventoryResponse>> getAll(
            com.crm.retail.modules.inventory.dto.request.InventorySearchRequest request) {

        List<InventoryResponse> responses = inventoryService.getAllInventories(request);
        return ApiSuccessResponse.of(responses);
    }

    @GetMapping("/transactions")
    @PreAuthorize("isAuthenticated()")
    public ApiSuccessResponse<Page<InventoryTransactionResponse>> getTransactions(
            com.crm.retail.modules.inventory.dto.request.InventoryTransactionSearchRequest request) {
        
        Page<InventoryTransactionResponse> responses = inventoryService.getInventoryTransactions(request);
        return ApiSuccessResponse.of(responses);
    }
}
