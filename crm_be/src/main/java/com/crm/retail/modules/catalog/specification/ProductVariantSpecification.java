package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.constant.ProductVariantStatus;
import com.crm.retail.modules.catalog.entity.ProductVariant;
import org.springframework.data.jpa.domain.Specification;

public class ProductVariantSpecification {

    public static Specification<ProductVariant> hasStatus(ProductVariantStatus status) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("status"), status);
    }

    public static Specification<ProductVariant> isNotDeleted() {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.isNull(root.get("deletedAt"));
    }

    public static Specification<ProductVariant> isDeleted() {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.isNotNull(root.get("deletedAt"));
    }

    public static Specification<ProductVariant> keywordLike(String keyword) {
        return (root, query, criteriaBuilder) -> {
            String pattern = "%" + keyword.toLowerCase() + "%";
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("sku")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("barcode")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.join("product").get("name")), pattern)
            );
        };
    }

    public static Specification<ProductVariant> fetchProductAndUnit() {
        return (root, query, criteriaBuilder) -> {
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("product", jakarta.persistence.criteria.JoinType.INNER)
                    .fetch("unit", jakarta.persistence.criteria.JoinType.LEFT);
            }
            return criteriaBuilder.conjunction();
        };
    }
}
