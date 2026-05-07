package com.crm.retail.modules.user.specification;

import com.crm.retail.modules.user.constant.StaffStatus;
import com.crm.retail.modules.user.entity.StaffProfile;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

public class StaffSpecification {

    public static Specification<StaffProfile> hasEmployeeCode(String code) {
        return (root, query, cb) -> cb.equal(root.get("employeeCode"), code);
    }

    public static Specification<StaffProfile> hasPhone(String phone) {
        return (root, query, cb) -> cb.equal(root.get("phone"), phone);
    }

    public static Specification<StaffProfile> hasStatus(StaffStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<StaffProfile> hasIdsIn(List<String> ids) {
        return (root, query, cb) -> root.get("id").in(ids);
    }

    public static Specification<StaffProfile> employeeCodeLike(String keyword) {
        return (root, query, cb) -> cb.like(root.get("employeeCode"), keyword + "%");
    }

    public static Specification<StaffProfile> fullNameLike(String keyword) {
        return (root, query, cb) -> cb.like(root.get("fullName"), keyword + "%");
    }

    public static Specification<StaffProfile> hasDepartmentId(String departmentId) {
        return (root, query, cb) -> cb.equal(root.get("department").get("id"), departmentId);
    }

    public static Specification<StaffProfile> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<StaffProfile> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
