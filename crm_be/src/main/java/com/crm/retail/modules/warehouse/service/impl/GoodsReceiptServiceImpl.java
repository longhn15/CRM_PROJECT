package com.crm.retail.modules.warehouse.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.modules.inventory.constant.InventoryRefType;
import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import com.crm.retail.modules.inventory.service.InventoryService;
import com.crm.retail.modules.procurement.constant.PurchaseOrderStatus;
import com.crm.retail.modules.procurement.entity.PurchaseOrder;
import com.crm.retail.modules.procurement.entity.PurchaseOrderItem;
import com.crm.retail.modules.procurement.repository.PurchaseOrderRepository;
import com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus;
import com.crm.retail.modules.warehouse.dto.request.CreateGoodsReceiptRequest;
import com.crm.retail.modules.warehouse.dto.request.GoodsReceiptSearchRequest;
import com.crm.retail.modules.warehouse.dto.request.ReceiveItemRequest;
import com.crm.retail.modules.warehouse.entity.GoodsReceipt;
import com.crm.retail.modules.warehouse.entity.GoodsReceiptItem;
import com.crm.retail.modules.warehouse.repository.GoodsReceiptItemRepository;
import com.crm.retail.modules.warehouse.repository.GoodsReceiptRepository;
import com.crm.retail.modules.warehouse.service.GoodsReceiptService;
import com.crm.retail.modules.warehouse.specification.GoodsReceiptSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GoodsReceiptServiceImpl implements GoodsReceiptService {

    private final GoodsReceiptRepository goodsReceiptRepository;
    private final GoodsReceiptItemRepository goodsReceiptItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final InventoryService inventoryService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public GoodsReceipt createDraft(CreateGoodsReceiptRequest request, String operatorId) {
        // Validate Purchase Order matching destination store
        if (request.getPurchaseOrderId() != null && !request.getPurchaseOrderId().trim().isEmpty()) {
            PurchaseOrder po = purchaseOrderRepository.findById(request.getPurchaseOrderId())
                    .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy đơn hàng PO tham chiếu"));
            if (!po.getStore().getId().equals(request.getStoreId())) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Đơn hàng PO tham chiếu không thuộc cửa hàng tiếp nhận này!");
            }
        }

        String code = generateUniqueGrnCode(LocalDate.now());

        GoodsReceipt gr = GoodsReceipt.builder()
                .code(code)
                .purchaseOrderId(request.getPurchaseOrderId())
                .storeId(request.getStoreId())
                .status(GoodsReceiptStatus.DRAFT)
                .receivedBy(operatorId)
                .note(request.getNote())
                .items(new ArrayList<>())
                .build();

        for (ReceiveItemRequest itemReq : request.getItems()) {
            GoodsReceiptItem item = GoodsReceiptItem.builder()
                    .goodsReceipt(gr)
                    .variantId(itemReq.getVariantId())
                    .purchaseOrderItemId(itemReq.getPurchaseOrderItemId())
                    .batchCode(itemReq.getBatchCode() != null && !itemReq.getBatchCode().trim().isEmpty() ? itemReq.getBatchCode().trim() : "N/A")
                    .expiryDate(itemReq.getExpiryDate())
                    .actualQty(itemReq.getActualQty())
                    .unitCost(itemReq.getUnitCost())
                    .build();
            gr.addItem(item);
        }

        return goodsReceiptRepository.save(gr);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public GoodsReceipt confirmReceipt(String id, String operatorId) {
        GoodsReceipt gr = goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        if (gr.getStatus() != GoodsReceiptStatus.DRAFT) {
            throw new AppException(ErrorCode.VALIDATION_FAILED);
        }

        // 1. Update Status of Goods Receipt to COMPLETED
        gr.setStatus(GoodsReceiptStatus.COMPLETED);

        // 2. Loop items to update inventories & inventory transactions & linked PO items
        PurchaseOrder linkedPo = null;
        if (gr.getPurchaseOrderId() != null) {
            linkedPo = purchaseOrderRepository.findById(gr.getPurchaseOrderId()).orElse(null);
        }

        for (GoodsReceiptItem item : gr.getItems()) {
            // A. Update inventory stock & transaction history (anti-race)
            inventoryService.addStock(
                    gr.getStoreId(),
                    item.getVariantId(),
                    item.getBatchCode(),
                    item.getExpiryDate(),
                    item.getActualQty(),
                    gr.getId(),
                    InventoryRefType.GRN,
                    InventoryTransactionType.PURCHASE_IN,
                    operatorId
            );

            // B. If linked to a PO, update the PO item received quantity
            if (linkedPo != null && item.getPurchaseOrderItemId() != null) {
                PurchaseOrderItem poItem = linkedPo.getItems().stream()
                        .filter(pi -> pi.getId().equals(item.getPurchaseOrderItemId()))
                        .findFirst()
                        .orElse(null);
                
                if (poItem != null) {
                    poItem.setReceivedQty(poItem.getReceivedQty() + item.getActualQty());
                }
            }
        }

        // 3. Reconcile Purchase Order Status if applicable
        if (linkedPo != null) {
            boolean allItemsFullyReceived = true;
            boolean hasAnyReceipt = false;

            for (PurchaseOrderItem poItem : linkedPo.getItems()) {
                if (poItem.getReceivedQty() < poItem.getOrderedQty()) {
                    allItemsFullyReceived = false;
                }
                if (poItem.getReceivedQty() > 0) {
                    hasAnyReceipt = true;
                }
            }

            if (allItemsFullyReceived) {
                linkedPo.setStatus(PurchaseOrderStatus.COMPLETED);
                linkedPo.setReceivedAt(java.time.LocalDateTime.now());
            } else if (hasAnyReceipt) {
                linkedPo.setStatus(PurchaseOrderStatus.PARTIALLY_RECEIVED);
            }
            purchaseOrderRepository.save(linkedPo);
        }

        return goodsReceiptRepository.save(gr);
    }

    @Override
    public GoodsReceipt getById(String id) {
        return goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));
    }

    @Override
    public List<GoodsReceipt> getAll() {
        return goodsReceiptRepository.findAll();
    }

    @Override
    public Page<GoodsReceipt> search(GoodsReceiptSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "receivedAt")
        );

        Specification<GoodsReceipt> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(GoodsReceiptSpecification.hasCode(request.getKeyword()));
        }
        if (StringUtils.hasText(request.getStoreId())) {
            spec = spec.and(GoodsReceiptSpecification.hasStoreId(request.getStoreId()));
        }
        if (request.getStatus() != null) {
            spec = spec.and(GoodsReceiptSpecification.hasStatus(request.getStatus()));
        }
        if (request.getStartDate() != null || request.getEndDate() != null) {
            spec = spec.and(GoodsReceiptSpecification.isBetweenDates(request.getStartDate(), request.getEndDate()));
        }

        return goodsReceiptRepository.findAll(spec, pageable);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public GoodsReceipt cancelReceipt(String id, String operatorId) {
        GoodsReceipt gr = goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy phiếu nhập kho"));

        if (gr.getStatus() != GoodsReceiptStatus.DRAFT) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Chỉ có thể hủy phiếu nhập kho ở trạng thái bản nháp!");
        }

        gr.setStatus(GoodsReceiptStatus.CANCELLED);
        gr.setReceivedBy(operatorId);
        return goodsReceiptRepository.save(gr);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public GoodsReceipt updateDraft(String id, CreateGoodsReceiptRequest request, String operatorId) {
        GoodsReceipt gr = goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy phiếu nhập kho"));

        if (gr.getStatus() != GoodsReceiptStatus.DRAFT) {
            throw new AppException(ErrorCode.VALIDATION_FAILED, "Chỉ có thể chỉnh sửa phiếu nhập kho ở trạng thái bản nháp!");
        }

        // Validate PO store association if specified
        if (request.getPurchaseOrderId() != null && !request.getPurchaseOrderId().trim().isEmpty()) {
            PurchaseOrder po = purchaseOrderRepository.findById(request.getPurchaseOrderId())
                    .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy đơn hàng PO tham chiếu"));
            if (!po.getStore().getId().equals(request.getStoreId())) {
                throw new AppException(ErrorCode.VALIDATION_FAILED, "Đơn hàng PO tham chiếu không thuộc cửa hàng tiếp nhận này!");
            }
        }

        // Clear existing items (JPA cascade and orphan removal deletes them from database automatically)
        gr.getItems().clear();

        gr.setStoreId(request.getStoreId());
        gr.setPurchaseOrderId(request.getPurchaseOrderId());
        gr.setNote(request.getNote());
        gr.setReceivedBy(operatorId);

        // Add new items
        for (ReceiveItemRequest itemReq : request.getItems()) {
            GoodsReceiptItem item = GoodsReceiptItem.builder()
                    .goodsReceipt(gr)
                    .variantId(itemReq.getVariantId())
                    .purchaseOrderItemId(itemReq.getPurchaseOrderItemId())
                    .batchCode(itemReq.getBatchCode() != null && !itemReq.getBatchCode().trim().isEmpty() ? itemReq.getBatchCode().trim() : "N/A")
                    .expiryDate(itemReq.getExpiryDate())
                    .actualQty(itemReq.getActualQty())
                    .unitCost(itemReq.getUnitCost())
                    .build();
            gr.addItem(item);
        }

        return goodsReceiptRepository.save(gr);
    }

    private synchronized String generateUniqueGrnCode(LocalDate date) {
        String formattedDate = date.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long totalCount = goodsReceiptRepository.count();
        int sequence = (int) totalCount + 1;
        String code = "GRN-" + formattedDate + "-" + String.format("%04d", sequence);
        while (goodsReceiptRepository.existsByCode(code)) {
            sequence++;
            code = "GRN-" + formattedDate + "-" + String.format("%04d", sequence);
        }
        return code;
    }
}
