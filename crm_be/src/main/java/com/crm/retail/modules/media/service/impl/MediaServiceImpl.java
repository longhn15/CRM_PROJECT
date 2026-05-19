package com.crm.retail.modules.media.service.impl;

import com.cloudinary.Cloudinary;
import com.crm.retail.common.exception.AppException;
import com.crm.retail.common.exception.ErrorCode;
import com.crm.retail.common.util.SecurityUtils;
import com.crm.retail.modules.media.constant.MediaProvider;
import com.crm.retail.modules.media.constant.MediaStatus;
import com.crm.retail.modules.media.constant.ResourceType;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import com.crm.retail.modules.media.entity.Media;
import com.crm.retail.modules.media.mapper.MediaMapper;
import com.crm.retail.modules.media.repository.MediaRepository;
import com.crm.retail.modules.media.service.MediaService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MediaServiceImpl implements MediaService {

    private final Cloudinary cloudinary;
    private final MediaRepository mediaRepository;
    private final MediaMapper mediaMapper;
    private final Tika tika;

    @Value("${cloudinary.folder:crm}")
    private String cloudinaryFolder;

    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024; 
    private static final long MAX_VIDEO_SIZE = 50 * 1024 * 1024;

    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = new HashSet<>(Arrays.asList("jpg", "jpeg", "png", "webp"));
    private static final Set<String> ALLOWED_IMAGE_MIME_TYPES = new HashSet<>(Arrays.asList("image/jpeg", "image/png", "image/webp"));

    private static final Set<String> ALLOWED_VIDEO_EXTENSIONS = new HashSet<>(Arrays.asList("mp4"));
    private static final Set<String> ALLOWED_VIDEO_MIME_TYPES = new HashSet<>(Arrays.asList("video/mp4"));

    @Override
    @Transactional
    public MediaResponse uploadFile(MultipartFile file) {
        validateFileNotEmpty(file);
        
        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "");
        validateFilename(originalFilename);

        String extension = extractAndValidateExtension(originalFilename);
        String realMimeType = detectMimeType(file);

        ResourceType resourceType = determineResourceType(extension, realMimeType);
        validateFileSize(file, resourceType);

        String generatedFilename = generateTimestampedFilename(originalFilename, extension);

        Map<?, ?> uploadResult = uploadToCloudinary(file, resourceType, generatedFilename);

        Media media = buildMediaEntity(uploadResult, extension, realMimeType, file.getSize(), resourceType);
        media = mediaRepository.save(media);
    
        logUploadSuccess(media, originalFilename);
        
        return mediaMapper.toResponse(media);
    }

    private void validateFileNotEmpty(MultipartFile file) {
        if (file.isEmpty()) {
            throw new AppException(ErrorCode.VALIDATION_FAILED);
        }
    }

    private void validateFilename(String filename) {
        if (!StringUtils.hasText(filename) || filename.contains("..")) {
            throw new AppException(ErrorCode.FILE_FORMAT_NOT_SUPPORTED);
        }
    }

    private String extractAndValidateExtension(String originalFilename) {
        String extension = StringUtils.getFilenameExtension(originalFilename);
        if (extension == null) {
            throw new AppException(ErrorCode.FILE_FORMAT_NOT_SUPPORTED);
        }
        return extension.toLowerCase();
    }

    private String detectMimeType(MultipartFile file) {
        try (InputStream is = file.getInputStream()) {
            String mimeType = tika.detect(is);
            if (mimeType == null || "application/octet-stream".equalsIgnoreCase(mimeType)) {
                throw new AppException(ErrorCode.FILE_FORMAT_NOT_SUPPORTED);
            }
            return mimeType.toLowerCase();
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to detect MIME type", e);
            throw new AppException(ErrorCode.FILE_FORMAT_NOT_SUPPORTED);
        }
    }

    private ResourceType determineResourceType(String extension, String mimeType) {
        if (ALLOWED_IMAGE_EXTENSIONS.contains(extension) && ALLOWED_IMAGE_MIME_TYPES.contains(mimeType)) {
            return ResourceType.IMAGE;
        } else if (ALLOWED_VIDEO_EXTENSIONS.contains(extension) && ALLOWED_VIDEO_MIME_TYPES.contains(mimeType)) {
            return ResourceType.VIDEO;
        }
        throw new AppException(ErrorCode.FILE_FORMAT_NOT_SUPPORTED);
    }

    private void validateFileSize(MultipartFile file, ResourceType resourceType) {
        long size = file.getSize();
        if (resourceType == ResourceType.IMAGE && size > MAX_IMAGE_SIZE) {
            throw new AppException(ErrorCode.FILE_TOO_LARGE);
        }
        if (resourceType == ResourceType.VIDEO && size > MAX_VIDEO_SIZE) {
            throw new AppException(ErrorCode.FILE_TOO_LARGE);
        }
    }

    private String generateTimestampedFilename(String originalFilename, String extension) {
        String baseName = StringUtils.stripFilenameExtension(originalFilename).replaceAll("[^a-zA-Z0-9.-]", "_");
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        return String.format("%s_%s_%s", baseName, timestamp, uniqueId);
    }

    private Map<?, ?> uploadToCloudinary(MultipartFile file, ResourceType resourceType, String publicId) {
        int maxRetries = 3;
        int attempt = 0;
        
        while (attempt < maxRetries) {
            try {
                Map<String, Object> params = new HashMap<>();
                params.put("folder", cloudinaryFolder);
                params.put("resource_type", resourceType == ResourceType.IMAGE ? "image" : "video");
                params.put("public_id", publicId);
                
                return cloudinary.uploader().upload(file.getBytes(), params);
            } catch (Exception e) {
                attempt++;
                log.warn("Cloudinary upload attempt {} failed: {}", attempt, e.getMessage());
                if (attempt >= maxRetries) {
                    log.error("Cloudinary upload failed after {} attempts", maxRetries, e);
                    throw new AppException(ErrorCode.FILE_UPLOAD_FAILED);
                }
                try {
                    Thread.sleep(1000L * attempt); 
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
                }
            }
        }
        throw new AppException(ErrorCode.FILE_UPLOAD_FAILED);
    }

    private Media buildMediaEntity(Map<?, ?> uploadResult, String extension, String mimeType, long originalSize, ResourceType resourceType) {
        String secureUrl = uploadResult.get("secure_url").toString();
        String publicId = uploadResult.get("public_id").toString();
        String format = uploadResult.get("format") != null ? uploadResult.get("format").toString() : extension;
        Integer size = uploadResult.get("bytes") != null ? ((Number) uploadResult.get("bytes")).intValue() : (int) originalSize;

        return Media.builder()
                .url(secureUrl)
                .storageKey(publicId)
                .provider(MediaProvider.CLOUDINARY)
                .resourceType(resourceType)
                .format(format)
                .mimeType(mimeType)
                .size(size)
                .status(MediaStatus.PENDING)
                .createdBy(SecurityUtils.getCurrentUserId().orElse(null))
                .build();
    }
    
    private void logUploadSuccess(Media media, String originalFilename) {
        log.info("File uploaded successfully - ID: {}, Filename: {}, Original Filename: {}, Resource Type: {}, Size: {}, User ID: {}",
                media.getId(), media.getStorageKey(), originalFilename, media.getResourceType(), media.getSize(), media.getCreatedBy());
    }
}
