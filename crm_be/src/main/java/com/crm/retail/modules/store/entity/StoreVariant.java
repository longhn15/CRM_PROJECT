package com.crm.retail.modules.store.entity;

import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import com.crm.retail.modules.store.constant.StoreVariantStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "store_variants")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreVariant {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "store_id", nullable = false)
    private Store store;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variant_id", nullable = false)
    private ProductVariant variant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private StoreVariantStatus status;

    @Column(name = "is_sellable", nullable = false)
    private Boolean isSellable;

    @Column(name = "is_displayed", nullable = false)
    private Boolean isDisplayed;

    @Column(name = "reorder_point", nullable = false)
    private Integer reorderPoint;

    @Column(name = "safety_stock", nullable = false)
    private Integer safetyStock;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "created_by", length = 36)
    private String createdBy;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "updated_by", length = 36)
    private String updatedBy;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(name = "deleted_by", length = 36)
    private String deletedBy;
}
