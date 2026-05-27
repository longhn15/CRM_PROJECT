package com.crm.retail.modules.procurement.service;

import com.crm.retail.modules.procurement.dto.request.CreatePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.request.PurchaseOrderSearchRequest;
import com.crm.retail.modules.procurement.dto.request.ReceivePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.request.UpdatePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.response.PurchaseOrderResponse;
import org.springframework.data.domain.Page;

public interface PurchaseOrderService {
    
    PurchaseOrderResponse createPurchaseOrder(CreatePurchaseOrderRequest request);
    
    PurchaseOrderResponse updatePurchaseOrder(String id, UpdatePurchaseOrderRequest request);
    
    PurchaseOrderResponse getPurchaseOrderById(String id);
    
    Page<PurchaseOrderResponse> searchPurchaseOrders(PurchaseOrderSearchRequest request);
    
    PurchaseOrderResponse receivePurchaseOrder(String id, ReceivePurchaseOrderRequest request);
    
    PurchaseOrderResponse cancelPurchaseOrder(String id);

    PurchaseOrderResponse placePurchaseOrder(String id);
}
