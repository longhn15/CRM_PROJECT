package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.constant.BrandStatus;
import com.crm.retail.modules.catalog.entity.Brand;
import org.springframework.data.jpa.domain.Specification;

public class BrandSpecification {

    public static Specification<Brand> hasCode(String code) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), "%" + code.toLowerCase() + "%");
    }

    public static Specification<Brand> hasName(String name) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Brand> hasStatus(BrandStatus status) {
        return (root, query, criteriaBuilder) ->
            criteriaBuilder.equal(root.get("status"), status);
    }

    public static Specification<Brand> isDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNotNull(root.get("deletedAt"));
    }

    public static Specification<Brand> isNotDeleted() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.isNull(root.get("deletedAt"));
    }
}
