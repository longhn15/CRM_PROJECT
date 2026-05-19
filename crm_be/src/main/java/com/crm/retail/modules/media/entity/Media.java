package com.crm.retail.modules.media.entity;

import com.crm.retail.modules.media.constant.MediaProvider;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.constant.ResourceType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "media")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Media {

    @Id
    @UuidGenerator
    @Column(name = "id", length = 36, updatable = false, nullable = false)
    private String id;

    @Column(name = "url", length = 2048, nullable = false)
    private String url;

    @Column(name = "storage_key", length = 255)
    private String storageKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider", nullable = false)
    private MediaProvider provider;

    @Enumerated(EnumType.STRING)
    @Column(name = "resource_type", nullable = false)
    private ResourceType resourceType;

    @Column(name = "format", length = 50)
    private String format;

    @Column(name = "mime_type", length = 100)
    private String mimeType;

    @Column(name = "size")
    private Integer size;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private MediaStatus status = MediaStatus.PENDING;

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
