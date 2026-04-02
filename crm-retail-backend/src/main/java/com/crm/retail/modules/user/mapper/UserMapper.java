package com.crm.retail.modules.user.mapper;

import com.crm.retail.modules.user.dto.response.UserResponse;
import com.crm.retail.modules.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper
public interface UserMapper {

    @Mapping(target = "role", source = "role.code")
    UserResponse toUserResponse(User user);
}
