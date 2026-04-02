package com.crm.retail.modules.promotion.mapper;

import com.crm.retail.modules.promotion.dto.PromotionResponse;
import com.crm.retail.modules.promotion.entity.Promotion;
import org.mapstruct.Mapper;

@Mapper
public interface PromotionMapper {
    PromotionResponse toPromotionResponse(Promotion promotion);
}
