package com.crm.retail.modules.warehouse.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "goods_receipt_items")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsReceiptItem {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "goods_receipt_id", nullable = false)
    private GoodsReceipt goodsReceipt;

    @Column(name = "variant_id", length = 36, nullable = false)
    private String variantId;

    @Column(name = "purchase_order_item_id", length = 36)
    private String purchaseOrderItemId;

    @Column(name = "batch_code", length = 50, nullable = false)
    @Builder.Default
    private String batchCode = "N/A";

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "actual_qty", nullable = false)
    private Integer actualQty;

    @Column(name = "unit_cost", nullable = false, precision = 15, scale = 2)
    private BigDecimal unitCost;
}
