package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;

import java.util.List;

public interface ActionService {
    ActionResponse createAction(CreateActionRequest request);
    ActionResponse updateAction(String id, UpdateActionRequest request);
    ActionResponse getActionById(String id);
    List<ActionResponse> getAllActions();
    void softDeleteAction(String id);
    ActionResponse restoreAction(String id);
}
