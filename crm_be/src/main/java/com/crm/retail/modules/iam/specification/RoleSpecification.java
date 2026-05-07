package com.crm.retail.modules.iam.specification;

import com.crm.retail.modules.iam.constant.RoleStatus;
import com.crm.retail.modules.iam.entity.Role;
import org.springframework.data.jpa.domain.Specification;

public final class RoleSpecification {

    private RoleSpecification() {
    }

    public static Specification<Role> hasKeyword(String keyword) {
        return (root, query, cb) -> cb.or(
                cb.like(root.get("code"), "%" + keyword + "%"),
                cb.like(root.get("name"), "%" + keyword + "%")
        );
    }

    public static Specification<Role> hasStatus(RoleStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Role> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Role> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
