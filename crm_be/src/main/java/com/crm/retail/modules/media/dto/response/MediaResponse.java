package com.crm.retail.modules.media.dto.response;

import com.crm.retail.modules.media.constant.MediaProvider;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.constant.ResourceType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MediaResponse {
    private String id;
    private String url;
    private String storageKey;
    private MediaProvider provider;
    private ResourceType resourceType;
    private String format;
    private String mimeType;
    private Integer size;
    private MediaStatus status;
    private LocalDateTime createdAt;
    private String createdBy;
    private LocalDateTime updatedAt;
    private String updatedBy;
    private LocalDateTime deletedAt;
    private String deletedBy;
}
