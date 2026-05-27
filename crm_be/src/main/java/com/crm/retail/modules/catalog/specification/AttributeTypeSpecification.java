package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.entity.AttributeType;
import org.springframework.data.jpa.domain.Specification;

public class AttributeTypeSpecification {

    public static Specification<AttributeType> hasCode(String code) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), "%" + code.toLowerCase() + "%");
    }

    public static Specification<AttributeType> hasName(String name) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<AttributeType> isDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNotNull(root.get("deletedAt"));
    }

    public static Specification<AttributeType> isNotDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNull(root.get("deletedAt"));
    }
}
