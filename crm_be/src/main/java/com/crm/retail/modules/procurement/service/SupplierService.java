package com.crm.retail.modules.procurement.service;

import com.crm.retail.modules.procurement.dto.request.CreateSupplierRequest;
import com.crm.retail.modules.procurement.dto.request.SupplierSearchRequest;
import com.crm.retail.modules.procurement.dto.request.UpdateSupplierRequest;
import com.crm.retail.modules.procurement.dto.response.SupplierResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface SupplierService {
    SupplierResponse createSupplier(CreateSupplierRequest request);
    SupplierResponse updateSupplier(String id, UpdateSupplierRequest request);
    SupplierResponse getSupplierById(String id);
    List<SupplierResponse> getAllSuppliers();
    Page<SupplierResponse> searchSuppliers(SupplierSearchRequest request);
    void softDeleteSupplier(String id);
    SupplierResponse restoreSupplier(String id);
}
