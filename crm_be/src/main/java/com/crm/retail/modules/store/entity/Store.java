package com.crm.retail.modules.store.entity;

import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "stores")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Store {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private StoreType type;

    @Column(length = 50)
    private String phone;

    private String email;

    @Column(name = "address_line")
    private String addressLine;

    private String ward;

    private String district;

    private String province;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private StoreStatus status;

    @Column(name = "opened_at", nullable = false)
    private LocalTime openedAt;

    @Column(name = "closed_at", nullable = false)
    private LocalTime closedAt;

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
