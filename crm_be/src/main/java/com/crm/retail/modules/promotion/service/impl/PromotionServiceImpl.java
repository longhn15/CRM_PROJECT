package com.crm.retail.modules.promotion.service.impl;

import com.crm.retail.modules.promotion.dto.request.CreatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.PromotionResponse;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.entity.PromotionType;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import com.crm.retail.modules.promotion.service.PromotionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.math.RoundingMode;

@Service
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository repository;

    public PromotionServiceImpl(PromotionRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public PromotionResponse create(CreatePromotionRequest request) {
        validate(request);
        if (repository.existsByCode(request.getCode())) {
            throw new IllegalArgumentException("code.already_exists");
        }
        Promotion p = new Promotion();
        p.setCode(request.getCode());
        p.setName(request.getName());
        p.setDescription(request.getDescription());
        p.setType(request.getType());
        p.setValue(request.getValue());
        p.setMaxDiscount(request.getMaxDiscount());
        p.setMinOrderValue(request.getMinOrderValue());
        p.setActive(request.isActive());
        p.setStartAt(request.getStartAt());
        p.setEndAt(request.getEndAt());
        Promotion saved = repository.save(p);
        return toResponse(saved);
    }

    @Override
    public PromotionResponse getById(String id) {
        return repository.findById(id).map(this::toResponse).orElse(null);
    }

    @Override
    @Transactional
    public PromotionResponse update(String id, CreatePromotionRequest request) {
        var opt = repository.findById(id);
        if (opt.isEmpty()) throw new IllegalArgumentException("not_found");
        Promotion p = opt.get();
        // prevent code change to duplicate
        if (!p.getCode().equals(request.getCode()) && repository.existsByCode(request.getCode())) {
            throw new IllegalArgumentException("code.already_exists");
        }
        p.setCode(request.getCode());
        p.setName(request.getName());
        p.setDescription(request.getDescription());
        p.setType(request.getType());
        p.setValue(request.getValue());
        p.setMaxDiscount(request.getMaxDiscount());
        p.setMinOrderValue(request.getMinOrderValue());
        p.setActive(request.isActive());
        p.setStartAt(request.getStartAt());
        p.setEndAt(request.getEndAt());
        Promotion saved = repository.save(p);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(String id) {
        var opt = repository.findById(id);
        if (opt.isEmpty()) return;
        Promotion p = opt.get();
        p.setActive(false);
        p.setDeletedAt(LocalDateTime.now());
        repository.save(p);
    }

    @Override
    public List<PromotionResponse> listAll() {
        return repository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public void validate(CreatePromotionRequest request) {
        if (request.getValue() == null) {
            throw new IllegalArgumentException("value.required");
        }
        if (request.getType() == PromotionType.PERCENT) {
            BigDecimal hundred = new BigDecimal("100");
            if (request.getValue().compareTo(BigDecimal.ZERO) <= 0 || request.getValue().compareTo(hundred) > 0) {
                throw new IllegalArgumentException("percent.invalid");
            }
        } else {
            if (request.getValue().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("value.invalid");
            }
        }
        if (request.getMinOrderValue() != null && request.getMinOrderValue().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("minOrderValue.invalid");
        }
        if (request.getStartAt() != null && request.getEndAt() != null) {
            if (request.getStartAt().isAfter(request.getEndAt())) {
                throw new IllegalArgumentException("period.invalid");
            }
        }
    }

    @Override
    public com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse validatePromotion(com.crm.retail.modules.promotion.dto.request.ValidatePromotionRequest request) {
        com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse resp = new com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse();
        var opt = repository.findByCode(request.getCode());
        if (opt.isEmpty()) {
            resp.setValid(false);
            resp.setReason("not_found");
            return resp;
        }
        Promotion p = opt.get();
        if (!p.isActive()) {
            resp.setValid(false);
            resp.setReason("inactive");
            return resp;
        }
        var now = LocalDateTime.now();
        if (p.getStartAt() != null && now.isBefore(p.getStartAt())) {
            resp.setValid(false);
            resp.setReason("not_started");
            return resp;
        }
        if (p.getEndAt() != null && now.isAfter(p.getEndAt())) {
            resp.setValid(false);
            resp.setReason("expired");
            return resp;
        }
        if (p.getMinOrderValue() != null && request.getSubtotal().compareTo(p.getMinOrderValue()) < 0) {
            resp.setValid(false);
            resp.setReason("min_order_unmet");
            return resp;
        }

        java.math.BigDecimal subtotal = request.getSubtotal();
        java.math.BigDecimal discount = java.math.BigDecimal.ZERO;
        if (p.getType() == PromotionType.FIXED) {
            discount = p.getValue();
        } else {
            // percent
            discount = subtotal.multiply(p.getValue()).divide(new java.math.BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }
        if (p.getMaxDiscount() != null) {
            if (discount.compareTo(p.getMaxDiscount()) > 0) discount = p.getMaxDiscount();
        }
        if (discount.compareTo(subtotal) > 0) discount = subtotal;

        resp.setValid(true);
        resp.setDiscountAmount(discount);
        resp.setFinalAmount(subtotal.subtract(discount));
        return resp;
    }

    private PromotionResponse toResponse(Promotion p) {
        PromotionResponse r = new PromotionResponse();
        r.setId(p.getId());
        r.setCode(p.getCode());
        r.setName(p.getName());
        r.setDescription(p.getDescription());
        r.setType(p.getType());
        r.setValue(p.getValue());
        r.setMaxDiscount(p.getMaxDiscount());
        r.setMinOrderValue(p.getMinOrderValue());
        r.setActive(p.isActive());
        r.setStartAt(p.getStartAt());
        r.setEndAt(p.getEndAt());
        return r;
    }
}
