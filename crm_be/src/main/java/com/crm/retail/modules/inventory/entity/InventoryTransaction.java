package com.crm.retail.modules.inventory.entity;

import com.crm.retail.modules.inventory.constant.InventoryRefType;
import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "inventory_transactions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryTransaction {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @Column(name = "store_id", length = 36, nullable = false)
    private String storeId;

    @Column(name = "variant_id", length = 36, nullable = false)
    private String variantId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variant_id", referencedColumnName = "id", insertable = false, updatable = false)
    private com.crm.retail.modules.catalog.entity.ProductVariant variant;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false)
    private InventoryTransactionType transactionType;

    @Enumerated(EnumType.STRING)
    @Column(name = "ref_type", nullable = false)
    private InventoryRefType refType;

    @Column(name = "ref_id", length = 36, nullable = false)
    private String refId;

    @Column(name = "qty_change", nullable = false)
    private Integer qtyChange;

    @Column(name = "batch_code", length = 50, nullable = false)
    private String batchCode;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "created_by", length = 36)
    private String createdBy;
}
