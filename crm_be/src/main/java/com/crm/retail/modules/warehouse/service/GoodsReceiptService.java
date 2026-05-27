package com.crm.retail.modules.warehouse.service;

import com.crm.retail.modules.warehouse.dto.request.CreateGoodsReceiptRequest;
import com.crm.retail.modules.warehouse.dto.request.GoodsReceiptSearchRequest;
import com.crm.retail.modules.warehouse.entity.GoodsReceipt;
import org.springframework.data.domain.Page;

import java.util.List;

public interface GoodsReceiptService {
    GoodsReceipt createDraft(CreateGoodsReceiptRequest request, String operatorId);
    GoodsReceipt confirmReceipt(String id, String operatorId);
    GoodsReceipt cancelReceipt(String id, String operatorId);
    GoodsReceipt updateDraft(String id, CreateGoodsReceiptRequest request, String operatorId);
    GoodsReceipt getById(String id);
    List<GoodsReceipt> getAll();
    Page<GoodsReceipt> search(GoodsReceiptSearchRequest request);
}
