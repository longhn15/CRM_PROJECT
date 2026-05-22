package com.crm.retail.modules.promotion.controller;

import com.crm.retail.modules.promotion.dto.request.CreatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.PromotionResponse;
import com.crm.retail.modules.promotion.service.PromotionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/promotions")
public class PromotionController {

    private final PromotionService promotionService;

    public PromotionController(PromotionService promotionService) {
        this.promotionService = promotionService;
    }

    @PostMapping
    public ResponseEntity<PromotionResponse> create(@Valid @RequestBody CreatePromotionRequest request) {
        PromotionResponse r = promotionService.create(request);
        return ResponseEntity.ok(r);
    }

    @GetMapping
    public ResponseEntity<List<PromotionResponse>> list() {
        return ResponseEntity.ok(promotionService.listAll());
    }

    @PostMapping("/validate")
    public ResponseEntity<com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse> validate(@Valid @RequestBody com.crm.retail.modules.promotion.dto.request.ValidatePromotionRequest request) {
        var r = promotionService.validatePromotion(request);
        return ResponseEntity.ok(r);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PromotionResponse> get(@PathVariable String id) {
        var r = promotionService.getById(id);
        if (r == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(r);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PromotionResponse> update(@PathVariable String id, @Valid @RequestBody CreatePromotionRequest request) {
        var existing = promotionService.getById(id);
        if (existing == null) return ResponseEntity.notFound().build();
        PromotionResponse updated = promotionService.update(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        promotionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
