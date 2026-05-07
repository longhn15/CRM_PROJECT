package com.crm.retail.modules.user.dto.request;

import com.crm.retail.modules.user.constant.StaffStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StaffSearchRequest {
    private String keyword; // employee_code or fullname
    private String phone;
    private StaffStatus status;
    private String departmentId;
    private Boolean includeDeleted;
    private int page = 1;
    private int size = 10;
}
