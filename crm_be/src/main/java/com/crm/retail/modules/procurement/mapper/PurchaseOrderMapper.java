package com.crm.retail.modules.procurement.mapper;

import com.crm.retail.modules.procurement.dto.request.CreatePurchaseOrderItemRequest;
import com.crm.retail.modules.procurement.dto.request.CreatePurchaseOrderRequest;
import com.crm.retail.modules.procurement.dto.response.PurchaseOrderItemResponse;
import com.crm.retail.modules.procurement.dto.response.PurchaseOrderResponse;
import com.crm.retail.modules.procurement.entity.PurchaseOrder;
import com.crm.retail.modules.procurement.entity.PurchaseOrderItem;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class PurchaseOrderMapper {

    public PurchaseOrderItemResponse toItemResponse(PurchaseOrderItem item) {
        if (item == null) return null;
        
        PurchaseOrderItemResponse response = new PurchaseOrderItemResponse();
        response.setId(item.getId());
        if (item.getVariant() != null) {
            response.setVariantId(item.getVariant().getId());
            if (item.getVariant().getProduct() != null && item.getVariant().getProduct().getUnit() != null) {
                response.setUnitName(item.getVariant().getProduct().getUnit().getName());
            } else {
                response.setUnitName("Cái");
            }
        } else {
            response.setUnitName("Cái");
        }
        response.setVariantNameSnapshot(item.getVariantNameSnapshot());
        response.setSkuSnapshot(item.getSkuSnapshot());
        response.setOrderedQty(item.getOrderedQty());
        response.setReceivedQty(item.getReceivedQty());
        response.setUnitCost(item.getUnitCost());
        response.setDiscountRate(item.getDiscountRate());
        response.setDiscountAmount(item.getDiscountAmount());
        response.setTaxRate(item.getTaxRate());
        response.setTaxAmount(item.getTaxAmount());
        response.setLineTotal(item.getLineTotal());
        response.setCreatedAt(item.getCreatedAt());
        response.setCreatedBy(item.getCreatedBy());
        return response;
    }

    public PurchaseOrderResponse toResponse(PurchaseOrder po) {
        if (po == null) return null;

        PurchaseOrderResponse response = new PurchaseOrderResponse();
        response.setId(po.getId());
        response.setCode(po.getCode());
        
        if (po.getSupplier() != null) {
            response.setSupplierId(po.getSupplier().getId());
            response.setSupplierName(po.getSupplier().getName());
            response.setSupplierCode(po.getSupplier().getCode());
        }

        if (po.getStore() != null) {
            response.setStoreId(po.getStore().getId());
            response.setStoreName(po.getStore().getName());
            response.setStoreCode(po.getStore().getCode());
        }

        response.setStatus(po.getStatus());
        response.setOrderDate(po.getOrderDate());
        response.setExpectedDeliveryDate(po.getExpectedDeliveryDate());
        response.setReceivedAt(po.getReceivedAt());
        
        response.setSubtotalAmount(po.getSubtotalAmount());
        response.setDiscountAmount(po.getDiscountAmount());
        response.setTaxAmount(po.getTaxAmount());
        response.setShippingFee(po.getShippingFee());
        response.setFinalAmount(po.getFinalAmount());
        
        response.setPaymentTermDays(po.getPaymentTermDays());
        response.setNote(po.getNote());
        
        if (po.getItems() != null) {
            response.setItems(po.getItems().stream()
                    .map(this::toItemResponse)
                    .collect(Collectors.toList()));
        } else {
            response.setItems(Collections.emptyList());
        }

        response.setCreatedAt(po.getCreatedAt());
        response.setCreatedBy(po.getCreatedBy());
        response.setUpdatedAt(po.getUpdatedAt());
        response.setUpdatedBy(po.getUpdatedBy());

        return response;
    }
}
