package com.crm.retail.modules.promotion.service.impl;

import com.crm.retail.common.constant.DiscountType;
import com.crm.retail.common.exception.BusinessException;
import com.crm.retail.common.exception.ResourceNotFoundException;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.common.util.CodeGenerator;
import com.crm.retail.modules.promotion.dto.*;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.mapper.PromotionMapper;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import com.crm.retail.modules.promotion.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository promotionRepository;
    private final PromotionMapper promotionMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PromotionResponse> getAll(Pageable pageable) {
        Page<PromotionResponse> page = promotionRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(promotionMapper::toPromotionResponse);
        return PageResponse.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PromotionResponse getById(Long id) {
        return promotionMapper.toPromotionResponse(findById(id));
    }

    @Override
    @Transactional
    public PromotionResponse create(CreatePromotionRequest request) {
        if (promotionRepository.existsByPromotionCode(request.getPromotionCode())) {
            throw new BusinessException("CODE_EXISTS", "Promotion code already exists");
        }
        validatePromotionRules(request.getDiscountType(), request.getDiscountValue());
        if (request.getEndAt().isBefore(request.getStartAt())) {
            throw new BusinessException("End date must be after start date");
        }

        Promotion promotion = Promotion.builder()
                .promotionCode(request.getPromotionCode().toUpperCase())
                .name(request.getName())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .minOrderValue(request.getMinOrderValue() != null ? request.getMinOrderValue() : BigDecimal.ZERO)
                .startAt(request.getStartAt())
                .endAt(request.getEndAt())
                .description(request.getDescription())
                .status("ACTIVE")
                .build();
        return promotionMapper.toPromotionResponse(promotionRepository.save(promotion));
    }

    @Override
    @Transactional
    public PromotionResponse update(Long id, CreatePromotionRequest request) {
        Promotion promotion = findById(id);
        validatePromotionRules(request.getDiscountType(), request.getDiscountValue());
        promotion.setName(request.getName());
        promotion.setDiscountType(request.getDiscountType());
        promotion.setDiscountValue(request.getDiscountValue());
        promotion.setMinOrderValue(request.getMinOrderValue() != null ? request.getMinOrderValue() : BigDecimal.ZERO);
        promotion.setStartAt(request.getStartAt());
        promotion.setEndAt(request.getEndAt());
        promotion.setDescription(request.getDescription());
        return promotionMapper.toPromotionResponse(promotionRepository.save(promotion));
    }

    @Override
    @Transactional
    public void changeStatus(Long id, String status) {
        if (!status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new BusinessException("Invalid status: " + status);
        }
        Promotion promotion = findById(id);
        promotion.setStatus(status);
        promotionRepository.save(promotion);
    }

    @Override
    @Transactional(readOnly = true)
    public ValidatePromotionResponse validate(ValidatePromotionRequest request) {
        var optPromotion = promotionRepository.findValidPromotion(
                request.getPromotionCode(), LocalDateTime.now(), request.getSubtotal());

        if (optPromotion.isEmpty()) {
            return ValidatePromotionResponse.builder()
                    .valid(false)
                    .message("Promotion is not valid or minimum order amount not met")
                    .discountAmount(BigDecimal.ZERO)
                    .totalAmount(request.getSubtotal())
                    .build();
        }

        Promotion promotion = optPromotion.get();
        BigDecimal discount = calculateDiscount(promotion, request.getSubtotal());

        return ValidatePromotionResponse.builder()
                .valid(true)
                .message("Promotion applied successfully")
                .discountAmount(discount)
                .totalAmount(request.getSubtotal().subtract(discount))
                .build();
    }

    /**
     * Calculates discount amount ensuring it does not exceed the subtotal.
     */
    public BigDecimal calculateDiscount(Promotion promotion, BigDecimal subtotal) {
        BigDecimal discount;
        if (promotion.getDiscountType() == DiscountType.PERCENT) {
            discount = subtotal.multiply(promotion.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discount = promotion.getDiscountValue();
        }
        // Discount must not exceed subtotal
        return discount.min(subtotal);
    }

    private void validatePromotionRules(DiscountType type, BigDecimal value) {
        if (type == DiscountType.PERCENT && value.compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new BusinessException("Percentage discount cannot exceed 100");
        }
    }

    private Promotion findById(Long id) {
        return promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion", id));
    }
}
