package com.crm.retail.modules.iam.service;

import com.crm.retail.modules.iam.dto.request.CreateActionRequest;
import com.crm.retail.modules.iam.dto.request.UpdateActionRequest;
import com.crm.retail.modules.iam.dto.response.ActionResponse;
import com.crm.retail.modules.iam.dto.response.CountsResponse;
import org.springframework.data.domain.Page;
import com.crm.retail.modules.iam.dto.request.ActionSearchRequest;
import java.util.List;

public interface ActionService {
    ActionResponse createAction(CreateActionRequest request);

    ActionResponse updateAction(String id, UpdateActionRequest request);

    ActionResponse getActionById(String id);

    List<ActionResponse> getAllActions();

    Page<ActionResponse> searchActions(ActionSearchRequest request);

    void softDeleteAction(String id);
    CountsResponse getActionCounts();

    ActionResponse restoreAction(String id);
}
