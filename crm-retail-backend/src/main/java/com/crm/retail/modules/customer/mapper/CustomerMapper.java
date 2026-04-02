package com.crm.retail.modules.customer.mapper;

import com.crm.retail.modules.customer.dto.response.CustomerResponse;
import com.crm.retail.modules.customer.entity.Customer;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface CustomerMapper {

    @Mapping(target = "createdByName", source = "createdBy.fullName")
    CustomerResponse toCustomerResponse(Customer customer);
}
