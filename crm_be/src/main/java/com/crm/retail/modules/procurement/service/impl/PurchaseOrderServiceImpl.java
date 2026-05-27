package com.crm.retail.modules.procurement.service.impl;

import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.catalog.repository.ProductVariantRepository;
import com.crm.retail.modules.procurement.constant.PurchaseOrderStatus;
import com.crm.retail.modules.procurement.dto.request.*;
import com.crm.retail.modules.procurement.dto.response.PurchaseOrderResponse;
import com.crm.retail.modules.procurement.entity.PurchaseOrder;
import com.crm.retail.modules.procurement.entity.PurchaseOrderItem;
import com.crm.retail.modules.procurement.entity.Supplier;
import com.crm.retail.modules.procurement.mapper.PurchaseOrderMapper;
import com.crm.retail.modules.procurement.repository.PurchaseOrderItemRepository;
import com.crm.retail.modules.procurement.repository.PurchaseOrderRepository;
import com.crm.retail.modules.procurement.repository.SupplierRepository;
import com.crm.retail.modules.procurement.service.PurchaseOrderService;
import com.crm.retail.modules.procurement.specification.PurchaseOrderSpecification;
import com.crm.retail.modules.store.constant.StoreVariantStatus;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.store.entity.StoreVariant;
import com.crm.retail.modules.store.repository.StoreRepository;
import com.crm.retail.modules.store.repository.StoreVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseOrderServiceImpl implements PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderItemRepository purchaseOrderItemRepository;
    private final SupplierRepository supplierRepository;
    private final StoreRepository storeRepository;
    private final StoreVariantRepository storeVariantRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PurchaseOrderMapper purchaseOrderMapper;

    @Override
    @Transactional
    public PurchaseOrderResponse createPurchaseOrder(CreatePurchaseOrderRequest request) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));

        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        String code = request.getCode();
        if (StringUtils.hasText(code)) {
            if (purchaseOrderRepository.existsByCode(code)) {
                throw new AppException(ErrorCode.SUPPLIER_CODE_DUPLICATED); // Or generic duplicate error
            }
        } else {
            code = generateUniquePoCode(request.getOrderDate());
        }

        PurchaseOrder po = PurchaseOrder.builder()
                .code(code)
                .supplier(supplier)
                .store(store)
                .status(PurchaseOrderStatus.DRAFT)
                .orderDate(request.getOrderDate())
                .expectedDeliveryDate(request.getExpectedDeliveryDate())
                .paymentTermDays(request.getPaymentTermDays())
                .shippingFee(request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO)
                .note(request.getNote())
                .items(new ArrayList<>())
                .build();

        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        po.setCreatedBy(currentUserId);
        po.setUpdatedBy(currentUserId);

        calculateAndAddItems(po, request.getItems(), currentUserId);
        
        return purchaseOrderMapper.toResponse(purchaseOrderRepository.save(po));
    }

    @Override
    @Transactional
    public PurchaseOrderResponse updatePurchaseOrder(String id, UpdatePurchaseOrderRequest request) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PURCHASE_ORDER_NOT_FOUND));

        if (po.getStatus() != PurchaseOrderStatus.DRAFT) {
            throw new AppException(ErrorCode.PURCHASE_ORDER_CANNOT_BE_MODIFIED);
        }

        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new AppException(ErrorCode.SUPPLIER_NOT_FOUND));

        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new AppException(ErrorCode.STORE_NOT_FOUND));

        po.setSupplier(supplier);
        po.setStore(store);
        po.setOrderDate(request.getOrderDate());
        po.setExpectedDeliveryDate(request.getExpectedDeliveryDate());
        po.setPaymentTermDays(request.getPaymentTermDays());
        po.setShippingFee(request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO);
        po.setNote(request.getNote());

        String currentUserId = SecurityUtils.getCurrentUserId().orElse("SYSTEM");
        po.setUpdatedBy(currentUserId);

        // Clear existing items and recalculate
        po.getItems().clear();
        calculateAndAddItems(po, request.getItems(), currentUserId);

        return purchaseOrderMapper.toResponse(purchaseOrderRepository.save(po));
    }

    @Override
    public PurchaseOrderResponse getPurchaseOrderById(String id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PURCHASE_ORDER_NOT_FOUND));
        return purchaseOrderMapper.toResponse(po);
    }

    @Override
    public Page<PurchaseOrderResponse> searchPurchaseOrders(PurchaseOrderSearchRequest request) {
        Pageable pageable = PageRequest.of(
                request.getPage() - 1,
                request.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<PurchaseOrder> spec = Specification.where(null);

        if (StringUtils.hasText(request.getKeyword())) {
            spec = spec.and(PurchaseOrderSpecification.hasKeyword(request.getKeyword()));
        }
        if (StringUtils.hasText(request.getStoreId())) {
            spec = spec.and(PurchaseOrderSpecification.hasStoreId(request.getStoreId()));
        }
        if (StringUtils.hasText(request.getSupplierId())) {
            spec = spec.and(PurchaseOrderSpecification.hasSupplierId(request.getSupplierId()));
        }
        if (request.getStatus() != null) {
            spec = spec.and(PurchaseOrderSpecification.hasStatus(request.getStatus()));
        }
        if (request.getStartDate() != null || request.getEndDate() != null) {
            spec = spec.and(PurchaseOrderSpecification.isBetweenDates(request.getStartDate(), request.getEndDate()));
        }

        spec = spec.and(PurchaseOrderSpecification.fetchAllRelationships());

        return purchaseOrderRepository.findAll(spec, pageable)
                .map(purchaseOrderMapper::toResponse);
    }

    @Override
    @Transactional
    public PurchaseOrderResponse receivePurchaseOrder(String id, ReceivePurchaseOrderRequest request) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PURCHASE_ORDER_NOT_FOUND));

        // Can only receive goods for orders in ORDERED or PARTIALLY_RECEIVED status
        if (po.getStatus() != PurchaseOrderStatus.ORDERED && po.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {
            throw new AppException(ErrorCode.PURCHASE_ORDER_CANNOT_BE_CANCELLED); // Or direct custom state error
        }

        Map<String, PurchaseOrderItem> itemMap = po.getItems().stream()
                .collect(Collectors.toMap(PurchaseOrderItem::getId, item -> item));

        for (ReceivePurchaseOrderItemRequest receiveReq : request.getItems()) {
            PurchaseOrderItem item = itemMap.get(receiveReq.getItemId());
            if (item == null) {
                throw new AppException(ErrorCode.PURCHASE_ORDER_ITEM_NOT_FOUND);
            }

            int currentReceived = item.getReceivedQty();
            int incrementalReceived = receiveReq.getReceivedQty();
            int newReceived = currentReceived + incrementalReceived;

            if (newReceived > item.getOrderedQty()) {
                throw new AppException(ErrorCode.PURCHASE_ORDER_INVALID_QUANTITY);
            }

            item.setReceivedQty(newReceived);
        }

        // Recheck all items to calculate overall status
        boolean allCompleted = true;
        boolean anyReceived = false;

        for (PurchaseOrderItem item : po.getItems()) {
            if (item.getReceivedQty() < item.getOrderedQty()) {
                allCompleted = false;
            }
            if (item.getReceivedQty() > 0) {
                anyReceived = true;
            }
        }

        if (allCompleted) {
            po.setStatus(PurchaseOrderStatus.COMPLETED);
            po.setReceivedAt(LocalDateTime.now());
        } else if (anyReceived) {
            po.setStatus(PurchaseOrderStatus.PARTIALLY_RECEIVED);
        } else {
            po.setStatus(PurchaseOrderStatus.ORDERED);
        }

        po.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return purchaseOrderMapper.toResponse(purchaseOrderRepository.save(po));
    }

    @Override
    @Transactional
    public PurchaseOrderResponse cancelPurchaseOrder(String id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PURCHASE_ORDER_NOT_FOUND));

        if (po.getStatus() != PurchaseOrderStatus.DRAFT && po.getStatus() != PurchaseOrderStatus.ORDERED) {
            throw new AppException(ErrorCode.PURCHASE_ORDER_CANNOT_BE_CANCELLED);
        }

        po.setStatus(PurchaseOrderStatus.CANCELLED);
        po.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return purchaseOrderMapper.toResponse(purchaseOrderRepository.save(po));
    }

    // Helper method to validate store assignment, calculate prices and populates PO items
    private void calculateAndAddItems(PurchaseOrder po, List<CreatePurchaseOrderItemRequest> itemsReq, String userId) {
        BigDecimal totalSubtotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;

        for (CreatePurchaseOrderItemRequest itemReq : itemsReq) {
            ProductVariant variant = productVariantRepository.findById(itemReq.getVariantId())
                    .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

            // Check store variant distribution. Auto-assign/distribute if not exists or inactive (Cách 2)
            StoreVariant storeVariant = storeVariantRepository.findByStoreIdAndVariantId(po.getStore().getId(), variant.getId())
                    .orElse(null);

            if (storeVariant == null) {
                storeVariant = StoreVariant.builder()
                        .store(po.getStore())
                        .product(variant.getProduct())
                        .variant(variant)
                        .status(StoreVariantStatus.ACTIVE)
                        .isSellable(true)
                        .isDisplayed(true)
                        .reorderPoint(0)
                        .safetyStock(0)
                        .createdBy(userId)
                        .updatedBy(userId)
                        .build();
                storeVariantRepository.save(storeVariant);
            } else if (storeVariant.getStatus() != StoreVariantStatus.ACTIVE) {
                storeVariant.setStatus(StoreVariantStatus.ACTIVE);
                storeVariant.setUpdatedBy(userId);
                storeVariantRepository.save(storeVariant);
            }

            BigDecimal unitCost = itemReq.getUnitCost();
            BigDecimal orderedQty = BigDecimal.valueOf(itemReq.getOrderedQty());

            // base cost = unit cost * quantity
            BigDecimal itemSubtotal = unitCost.multiply(orderedQty);

            // discount = base cost * (discount rate / 100)
            BigDecimal itemDiscount = itemSubtotal.multiply(itemReq.getDiscountRate())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            // taxable amount = base cost - discount
            BigDecimal taxableAmount = itemSubtotal.subtract(itemDiscount);

            // tax = taxable amount * (tax rate / 100)
            BigDecimal itemTax = taxableAmount.multiply(itemReq.getTaxRate())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            // line total = taxable amount + tax
            BigDecimal lineTotal = taxableAmount.add(itemTax);

            PurchaseOrderItem item = PurchaseOrderItem.builder()
                    .variant(variant)
                    .variantNameSnapshot(variant.getName() != null ? variant.getName() : variant.getProduct().getName())
                    .skuSnapshot(variant.getSku())
                    .orderedQty(itemReq.getOrderedQty())
                    .receivedQty(0)
                    .unitCost(unitCost)
                    .discountRate(itemReq.getDiscountRate())
                    .discountAmount(itemDiscount)
                    .taxRate(itemReq.getTaxRate())
                    .taxAmount(itemTax)
                    .lineTotal(lineTotal)
                    .createdBy(userId)
                    .build();

            po.addItem(item);

            totalSubtotal = totalSubtotal.add(itemSubtotal);
            totalDiscount = totalDiscount.add(itemDiscount);
            totalTax = totalTax.add(itemTax);
        }

        po.setSubtotalAmount(totalSubtotal);
        // We sum up the item-level discounts and add any global PO-level discount
        BigDecimal globalDiscount = po.getDiscountAmount();
        BigDecimal combinedDiscount = totalDiscount.add(globalDiscount != null ? globalDiscount : BigDecimal.ZERO);
        po.setDiscountAmount(combinedDiscount);
        po.setTaxAmount(totalTax);

        BigDecimal finalAmount = totalSubtotal.subtract(combinedDiscount).add(totalTax).add(po.getShippingFee());
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0) {
            finalAmount = BigDecimal.ZERO;
        }
        po.setFinalAmount(finalAmount);
    }

    @Override
    @Transactional
    public PurchaseOrderResponse placePurchaseOrder(String id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PURCHASE_ORDER_NOT_FOUND));

        if (po.getStatus() != PurchaseOrderStatus.DRAFT) {
            throw new AppException(ErrorCode.PURCHASE_ORDER_CANNOT_BE_MODIFIED);
        }

        po.setStatus(PurchaseOrderStatus.ORDERED);
        po.setUpdatedBy(SecurityUtils.getCurrentUserId().orElse("SYSTEM"));

        return purchaseOrderMapper.toResponse(purchaseOrderRepository.save(po));
    }

    // Thread-safe and unique purchase order code generator (daily)
    private synchronized String generateUniquePoCode(LocalDate date) {
        String formattedDate = date.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = purchaseOrderRepository.countByOrderDate(date);
        
        int sequence = (int) count + 1;
        String code = "PO-" + formattedDate + "-" + String.format("%04d", sequence);
        
        while (purchaseOrderRepository.existsByCode(code)) {
            sequence++;
            code = "PO-" + formattedDate + "-" + String.format("%04d", sequence);
        }
        return code;
    }
}
