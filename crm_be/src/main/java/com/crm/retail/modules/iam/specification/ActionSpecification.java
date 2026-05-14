package com.crm.retail.modules.iam.specification;

import com.crm.retail.modules.iam.entity.Action;
import org.springframework.data.jpa.domain.Specification;

public final class ActionSpecification {

    private ActionSpecification() {
    }

    public static Specification<Action> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Action> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Action> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Action> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
