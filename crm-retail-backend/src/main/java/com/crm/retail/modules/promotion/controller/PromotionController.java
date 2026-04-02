package com.crm.retail.modules.promotion.controller;

import com.crm.retail.common.response.ApiResponse;
import com.crm.retail.common.response.PageResponse;
import com.crm.retail.modules.promotion.dto.*;
import com.crm.retail.modules.promotion.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    @GetMapping
    @PreAuthorize("hasAuthority('promotion:view')")
    public ResponseEntity<ApiResponse<PageResponse<PromotionResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                promotionService.getAll(PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('promotion:view')")
    public ResponseEntity<ApiResponse<PromotionResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(promotionService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('promotion:create')")
    public ResponseEntity<ApiResponse<PromotionResponse>> create(@Valid @RequestBody CreatePromotionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(promotionService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('promotion:update')")
    public ResponseEntity<ApiResponse<PromotionResponse>> update(@PathVariable Long id,
                                                                   @Valid @RequestBody CreatePromotionRequest request) {
        return ResponseEntity.ok(ApiResponse.success(promotionService.update(id, request)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('promotion:change_status')")
    public ResponseEntity<ApiResponse<Void>> changeStatus(@PathVariable Long id,
                                                           @RequestBody Map<String, String> body) {
        promotionService.changeStatus(id, body.get("status"));
        return ResponseEntity.ok(ApiResponse.success(null, "Status updated"));
    }

    @PostMapping("/validate")
    @PreAuthorize("hasAuthority('promotion:view')")
    public ResponseEntity<ApiResponse<ValidatePromotionResponse>> validate(
            @Valid @RequestBody ValidatePromotionRequest request) {
        return ResponseEntity.ok(ApiResponse.success(promotionService.validate(request)));
    }
}
