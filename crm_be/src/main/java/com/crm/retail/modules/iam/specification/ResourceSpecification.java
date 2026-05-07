package com.crm.retail.modules.iam.specification;

import com.crm.retail.modules.iam.entity.Resource;
import org.springframework.data.jpa.domain.Specification;

public final class ResourceSpecification {

    private ResourceSpecification() {
    }

    public static Specification<Resource> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Resource> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Resource> hasModuleId(String moduleId) {
        return (root, query, cb) -> cb.equal(root.get("module").get("id"), moduleId);
    }

    public static Specification<Resource> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Resource> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
