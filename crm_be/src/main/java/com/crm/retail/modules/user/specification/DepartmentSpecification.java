package com.crm.retail.modules.user.specification;

import com.crm.retail.modules.user.constant.DepartmentStatus;
import com.crm.retail.modules.user.entity.Department;
import org.springframework.data.jpa.domain.Specification;

public class DepartmentSpecification {

    public static Specification<Department> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Department> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Department> hasStatus(DepartmentStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Department> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Department> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
