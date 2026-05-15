package com.crm.retail.modules.user.dto.request;
import com.crm.retail.modules.user.constant.UserStatus;
import lombok.Getter;
import lombok.Setter;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchRequest {
    private String keyword;
    private UserStatus status;
    private String roleId;
    private int page = 1;
    private int size = 10;
    private Boolean includeDeleted;
}
