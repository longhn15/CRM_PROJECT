package com.crm.retail.modules.promotion.service;

import com.crm.retail.modules.promotion.dto.request.CreatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.PromotionResponse;
import com.crm.retail.modules.promotion.dto.request.ValidatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse;

import java.util.List;

public interface PromotionService {
    PromotionResponse create(CreatePromotionRequest request);
    PromotionResponse getById(String id);
    List<PromotionResponse> listAll();
    void validate(CreatePromotionRequest request);
    ValidatePromotionResponse validatePromotion(ValidatePromotionRequest request);
    PromotionResponse update(String id, CreatePromotionRequest request);
    void delete(String id);
}
