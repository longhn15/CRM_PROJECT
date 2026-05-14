package com.crm.retail.modules.iam.controller;

import com.crm.retail.common.response.ApiSuccessResponse;
import com.crm.retail.modules.iam.dto.request.ActionSearchRequest;
import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import com.crm.retail.modules.iam.service.ActionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/v1/actions")
@RequiredArgsConstructor
public class ActionController {

    private final ActionService actionService;

    @PostMapping
    @PreAuthorize("hasAuthority('ACTION:CREATE')")
    public ApiSuccessResponse<ActionResponse> createAction(@Valid @RequestBody CreateActionRequest request) {
        ActionResponse response = actionService.createAction(request);
        return ApiSuccessResponse.of(response, HttpStatus.CREATED, "Tạo action thành công");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ACTION:UPDATE')")
    public ApiSuccessResponse<ActionResponse> updateAction(@PathVariable String id, @Valid @RequestBody UpdateActionRequest request) {
        ActionResponse response = actionService.updateAction(id, request);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Cập nhật action thành công");
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ACTION:READ')")
    public ApiSuccessResponse<ActionResponse> getActionById(@PathVariable String id) {
        return ApiSuccessResponse.of(actionService.getActionById(id));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('ACTION:READ')")
    public ApiSuccessResponse<Page<ActionResponse>> searchActions(ActionSearchRequest request) {
        return ApiSuccessResponse.of(actionService.searchActions(request));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ACTION:READ')")
    public ApiSuccessResponse<List<ActionResponse>> getAllActions() {
        return ApiSuccessResponse.of(actionService.getAllActions());
    }

    @GetMapping("/counts")
    @PreAuthorize("hasAuthority('ACTION:READ')")
    public ApiSuccessResponse<CountsResponse> getActionCounts() {
        return ApiSuccessResponse.of(actionService.getActionCounts());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ACTION:DELETE')")
    public ApiSuccessResponse<Void> deleteAction(@PathVariable String id) {
        actionService.softDeleteAction(id);
        return ApiSuccessResponse.of(null, HttpStatus.NO_CONTENT, "Xóa action thành công");
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('ACTION:RESTORE')")
    public ApiSuccessResponse<ActionResponse> restoreAction(@PathVariable String id) {
        ActionResponse response = actionService.restoreAction(id);
        return ApiSuccessResponse.of(response, HttpStatus.OK, "Khôi phục action thành công");
    }
}
