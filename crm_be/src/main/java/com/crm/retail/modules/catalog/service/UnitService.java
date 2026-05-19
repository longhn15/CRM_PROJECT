package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateUnitRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateUnitRequest;
import com.crm.retail.modules.catalog.dto.request.UnitSearchRequest;
import com.crm.retail.modules.catalog.dto.response.UnitResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface UnitService {
    UnitResponse createUnit(CreateUnitRequest request);
    UnitResponse updateUnit(String id, UpdateUnitRequest request);
    UnitResponse getUnitById(String id);
    List<UnitResponse> getAllUnits();
    Page<UnitResponse> searchUnits(UnitSearchRequest request);
    void softDeleteUnit(String id);
    UnitResponse restoreUnit(String id);
}
