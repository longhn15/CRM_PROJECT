package com.crm.retail.modules.catalog.specification;

import com.crm.retail.modules.catalog.constant.ProductStatus;
import com.crm.retail.modules.catalog.entity.Product;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

public class ProductSpecification {

    public static Specification<Product> hasStatus(ProductStatus status) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("status"), status);
    }

    public static Specification<Product> hasCategoryId(String categoryId) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("categoryId"), categoryId);
    }

    public static Specification<Product> hasBrandId(String brandId) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("brandId"), brandId);
    }

    public static Specification<Product> hasId(String id) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("id"), id);
    }

    public static Specification<Product> hasIdsIn(List<String> ids) {
        return (root, query, criteriaBuilder) ->
                root.get("id").in(ids);
    }

    public static Specification<Product> nameLike(String keyword) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), "%" + keyword.toLowerCase() + "%");
    }

    public static Specification<Product> codeLike(String keyword) {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), "%" + keyword.toLowerCase() + "%");
    }

    public static Specification<Product> barcodeLike(String keyword) {
        return (root, query, criteriaBuilder) -> {
            query.distinct(true);
            return criteriaBuilder.like(criteriaBuilder.lower(root.join("variants").get("barcode")), "%" + keyword.toLowerCase() + "%");
        };
    }

    public static Specification<Product> skuLike(String keyword) {
        return (root, query, criteriaBuilder) -> {
            query.distinct(true);
            return criteriaBuilder.like(criteriaBuilder.lower(root.join("variants").get("sku")), "%" + keyword.toLowerCase() + "%");
        };
    }

    public static Specification<Product> isNotDeleted() {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.isNull(root.get("deletedAt"));
    }

    public static Specification<Product> isDeleted() {
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.isNotNull(root.get("deletedAt"));
    }
}
