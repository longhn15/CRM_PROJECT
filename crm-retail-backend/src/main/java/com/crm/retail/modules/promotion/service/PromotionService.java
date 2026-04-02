package com.crm.retail.modules.promotion.service;

import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.promotion.dto.*;
import org.springframework.data.domain.Pageable;

public interface PromotionService {
    PageResponse<PromotionResponse> getAll(Pageable pageable);
    PromotionResponse getById(Long id);
    PromotionResponse create(CreatePromotionRequest request);
    PromotionResponse update(Long id, CreatePromotionRequest request);
    void changeStatus(Long id, String status);
    ValidatePromotionResponse validate(ValidatePromotionRequest request);
}
