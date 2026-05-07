package com.crm.retail.modules.user.mapper;

import com.crm.retail.modules.user.dto.response.StaffResponse;
import com.crm.retail.modules.user.entity.StaffProfile;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface StaffMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "departmentId", source = "department.id")
    @Mapping(target = "departmentName", source = "department.name")
    StaffResponse toResponse(StaffProfile profile);

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "department", ignore = true)
    @org.mapstruct.BeanMapping(nullValuePropertyMappingStrategy = org.mapstruct.NullValuePropertyMappingStrategy.IGNORE)
    void updateStaff(@org.mapstruct.MappingTarget StaffProfile profile, com.crm.retail.modules.user.dto.request.UpdateStaffRequest request);
}
