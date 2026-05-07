package com.crm.retail.modules.iam.specification;

import com.crm.retail.modules.iam.entity.Module;
import org.springframework.data.jpa.domain.Specification;

public final class ModuleSpecification {

    private ModuleSpecification() {
    }

    public static Specification<Module> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Module> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Module> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Module> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
