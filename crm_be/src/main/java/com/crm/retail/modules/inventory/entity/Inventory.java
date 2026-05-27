package com.crm.retail.modules.inventory.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDate;

@Entity
@Table(name = "inventories", uniqueConstraints = {
    @UniqueConstraint(name = "uk_store_variant_batch_expiry", columnNames = {"store_id", "variant_id", "batch_code", "expiry_date"})
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Inventory {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @Column(name = "store_id", length = 36, nullable = false)
    private String storeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "store_id", referencedColumnName = "id", insertable = false, updatable = false)
    private com.crm.retail.modules.store.entity.Store store;

    @Column(name = "variant_id", length = 36, nullable = false)
    private String variantId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variant_id", referencedColumnName = "id", insertable = false, updatable = false)
    private com.crm.retail.modules.catalog.entity.ProductVariant variant;

    @Column(name = "batch_code", length = 50, nullable = false)
    private String batchCode;

    @Column(name = "expiry_date", nullable = false)
    @Builder.Default
    private LocalDate expiryDate = LocalDate.of(9999, 12, 31);

    @Column(name = "on_hand_qty", nullable = false)
    @Builder.Default
    private Integer onHandQty = 0;

    @Column(name = "reserved_qty", nullable = false)
    @Builder.Default
    private Integer reservedQty = 0;
}
