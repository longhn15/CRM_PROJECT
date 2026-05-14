package com.crm.retail.modules.iam.constant;

/**
 * Kiểu ghi đè quyền cá nhân (User Permission Override)
 */
public enum OverrideType {
    /**
     * CHO PHÉP - Cấp quyền trực tiếp cho người dùng
     * Ưu tiên cao nhất, ghi đè kế thừa từ vai trò
     */
    ALLOW("Cho phép"),

    /**
     * TỪ CHỐI - Từ chối quyền cho người dùng
     * Thậm chí nếu vai trò có quyền này
     */
    DENY("Từ chối"),

    /**
     * KỂ THỪA - Kế thừa quyền từ vai trò được gán
     * Không có ghi đè cá nhân
     */
    INHERIT("Kế thừa");

    private final String displayName;

    OverrideType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
