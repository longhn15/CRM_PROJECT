package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.constant.CategoryStatus;
import com.crm.retail.modules.catalog.entity.Category;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.JoinType;

public class CategorySpecification {
    
    public static Specification<Category> fetchParent() {
        return (root, query, criteriaBuilder) -> {
            if (Long.class != query.getResultType() && long.class != query.getResultType()) {
                root.fetch("parent", JoinType.LEFT);
            }
            return criteriaBuilder.conjunction();
        };
    }
    
    public static Specification<Category> hasCode(String code) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), "%" + code.toLowerCase() + "%");
    }

    public static Specification<Category> hasName(String name) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Category> hasStatus(CategoryStatus status) {
        return (root, query, criteriaBuilder) ->
            criteriaBuilder.equal(root.get("status"), status);
    }

    public static Specification<Category> isDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNotNull(root.get("deletedAt"));
    }

    public static Specification<Category> isNotDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNull(root.get("deletedAt"));
    }

    public static Specification<Category> hasParentId(String parentId) {
        return (root, query, criteriaBuilder) ->
            criteriaBuilder.equal(root.get("parentId"), parentId);
    }
}

