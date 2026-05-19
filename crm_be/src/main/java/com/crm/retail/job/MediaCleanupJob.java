package com.crm.retail.job;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.constant.ResourceType;
import com.crm.retail.modules.media.entity.Media;
import com.crm.retail.modules.media.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class MediaCleanupJob {

    private final MediaRepository mediaRepository;
    private final Cloudinary cloudinary;

    /**
     * Run every day at 2:00 AM to clean up PENDING media older than 1 day.
     * Processes in batches to avoid high memory consumption.
     */
    @Scheduled(cron = "0 0 4 * * ?")
    public void cleanupPendingMedia() {
        log.info("Starting cleanup of PENDING media older than 1 day...");
        
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(1);
        int batchSize = 100;
        int totalDeleted = 0;

        while (true) {
            Page<Media> mediaPage = mediaRepository.findByStatusAndCreatedAtBefore(
                    MediaStatus.PENDING, 
                    cutoffDate, 
                    PageRequest.of(0, batchSize) 
            );

            if (mediaPage.isEmpty()) {
                break;
            }

            List<Media> batch = mediaPage.getContent();
            
            // Delete from Cloudinary in batches grouped by ResourceType
            Map<ResourceType, List<String>> publicIdsByType = batch.stream()
                    .collect(Collectors.groupingBy(
                            Media::getResourceType,
                            Collectors.mapping(Media::getStorageKey, Collectors.toList())
                    ));

            for (Map.Entry<ResourceType, List<String>> entry : publicIdsByType.entrySet()) {
                List<String> publicIds = entry.getValue();
                String resourceTypeStr = entry.getKey() == ResourceType.IMAGE ? "image" : "video";
                
                try {
                    // Use Cloudinary Admin API to delete resources in bulk
                    Map<?, ?> result = cloudinary.api().deleteResources(
                            publicIds, 
                            ObjectUtils.asMap("resource_type", resourceTypeStr)
                    );
                    log.debug("Cloudinary deletion result for type {}: {}", resourceTypeStr, result);
                } catch (Exception e) {
                    log.error("Failed to delete batch of {} from Cloudinary. Public IDs: {}", resourceTypeStr, publicIds, e);
                    // Continue execution; DB deletion can proceed, or we could handle retries.
                    // If Cloudinary fails, orphaned files might remain, but we still clean the DB.
                }
            }

            // Delete from Database physically
            mediaRepository.deleteAllInBatch(batch);
            totalDeleted += batch.size();
            log.info("Cleaned up {} PENDING media records in current batch", batch.size());

            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.warn("Cleanup job interrupted during sleep", e);
                break;
            }
        }

        log.info("Finished cleanup of PENDING media. Total deleted: {}", totalDeleted);
    }
}
