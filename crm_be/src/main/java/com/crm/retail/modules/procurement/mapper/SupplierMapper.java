package com.crm.retail.modules.procurement.mapper;

import com.crm.retail.modules.procurement.dto.request.CreateSupplierRequest;
import com.crm.retail.modules.procurement.dto.response.SupplierResponse;
import com.crm.retail.modules.procurement.entity.Supplier;
import org.springframework.stereotype.Component;

@Component
public class SupplierMapper {

    public Supplier toEntity(CreateSupplierRequest request) {
        if (request == null) return null;
        return Supplier.builder()
                .code(request.getCode())
                .name(request.getName())
                .supplierGroupId(request.getSupplierGroupId())
                .taxCode(request.getTaxCode())
                .contactName(request.getContactName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .website(request.getWebsite())
                .addressLine(request.getAddressLine())
                .ward(request.getWard())
                .district(request.getDistrict())
                .province(request.getProvince())
                .bankName(request.getBankName())
                .bankAccountNo(request.getBankAccountNo())
                .bankAccountName(request.getBankAccountName())
                .currencyCode(request.getCurrencyCode() != null ? request.getCurrencyCode() : "VND")
                .status(request.getStatus())
                .note(request.getNote())
                .build();
    }

    public SupplierResponse toResponse(Supplier supplier) {
        if (supplier == null) return null;
        SupplierResponse response = new SupplierResponse();
        response.setId(supplier.getId());
        response.setCode(supplier.getCode());
        response.setName(supplier.getName());
        response.setSupplierGroupId(supplier.getSupplierGroupId());
        response.setTaxCode(supplier.getTaxCode());
        response.setContactName(supplier.getContactName());
        response.setPhone(supplier.getPhone());
        response.setEmail(supplier.getEmail());
        response.setWebsite(supplier.getWebsite());
        response.setAddressLine(supplier.getAddressLine());
        response.setWard(supplier.getWard());
        response.setDistrict(supplier.getDistrict());
        response.setProvince(supplier.getProvince());
        response.setBankName(supplier.getBankName());
        response.setBankAccountNo(supplier.getBankAccountNo());
        response.setBankAccountName(supplier.getBankAccountName());
        response.setCurrencyCode(supplier.getCurrencyCode());
        response.setStatus(supplier.getStatus());
        response.setNote(supplier.getNote());
        response.setCreatedAt(supplier.getCreatedAt());
        response.setCreatedBy(supplier.getCreatedBy());
        response.setUpdatedAt(supplier.getUpdatedAt());
        response.setUpdatedBy(supplier.getUpdatedBy());
        response.setDeletedAt(supplier.getDeletedAt());
        response.setDeletedBy(supplier.getDeletedBy());
        return response;
    }
}
