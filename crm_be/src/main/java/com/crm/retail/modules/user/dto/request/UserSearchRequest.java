package com.crm.retail.modules.user.dto.request;
import com.crm.retail.modules.user.constant.UserStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserSearchRequest {
    private String keyword;
    private UserStatus status;
    private int page = 1;
    private int size = 10;
}
