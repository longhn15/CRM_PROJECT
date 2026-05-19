package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.constant.UnitStatus;
import com.crm.retail.modules.catalog.entity.Unit;
import org.springframework.data.jpa.domain.Specification;

public class UnitSpecification {

    public static Specification<Unit> hasCode(String code) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), "%" + code.toLowerCase() + "%");
    }

    public static Specification<Unit> hasName(String name) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Unit> hasStatus(UnitStatus status) {
        return (root, query, criteriaBuilder) ->
            criteriaBuilder.equal(root.get("status"), status);
    }

    public static Specification<Unit> isDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNotNull(root.get("deletedAt"));
    }

    public static Specification<Unit> isNotDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNull(root.get("deletedAt"));
    }
}
