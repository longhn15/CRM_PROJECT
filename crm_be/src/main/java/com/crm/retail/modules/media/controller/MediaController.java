package com.crm.retail.modules.media.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.media.dto.response.MediaResponse;
import com.crm.retail.modules.media.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/media")
@RequiredArgsConstructor
public class MediaController {
    
    private final MediaService mediaService;

    @PostMapping("/upload")
    @PreAuthorize("hasAuthority('MEDIA:CREATE')")
    public ApiSuccessResponse<MediaResponse> uploadFile(@RequestParam("file") MultipartFile file) {
        MediaResponse response = mediaService.uploadFile(file);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tải file lên thành công");
    }
}
