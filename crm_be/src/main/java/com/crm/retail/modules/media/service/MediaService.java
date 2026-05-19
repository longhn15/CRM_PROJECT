package com.crm.retail.modules.media.service;

import com.crm.retail.modules.media.dto.response.MediaResponse;
import org.springframework.web.multipart.MultipartFile;

public interface MediaService {
    MediaResponse uploadFile(MultipartFile file);
}
