package com.crm.retail.modules.store.specification;

import com.crm.retail.modules.store.constant.StoreVariantStatus;
import com.crm.retail.modules.store.entity.StoreVariant;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public class StoreVariantSpecification {

    public static Specification<StoreVariant> withAssociations() {
        return (root, query, cb) -> {
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("store", JoinType.LEFT);
                root.fetch("product", JoinType.LEFT);
                root.fetch("variant", JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    public static Specification<StoreVariant> hasStoreId(String storeId) {
        return (root, query, cb) -> storeId == null ? null : cb.equal(root.get("store").get("id"), storeId);
    }

    public static Specification<StoreVariant> hasProductId(String productId) {
        return (root, query, cb) -> productId == null ? null : cb.equal(root.get("product").get("id"), productId);
    }

    public static Specification<StoreVariant> hasStatus(StoreVariantStatus status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<StoreVariant> hasSellable(Boolean isSellable) {
        return (root, query, cb) -> isSellable == null ? null : cb.equal(root.get("isSellable"), isSellable);
    }

    public static Specification<StoreVariant> hasDisplayed(Boolean isDisplayed) {
        return (root, query, cb) -> isDisplayed == null ? null : cb.equal(root.get("isDisplayed"), isDisplayed);
    }

    public static Specification<StoreVariant> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return null;
            }
            String pattern = "%" + keyword.trim().toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("product").get("name")), pattern),
                cb.like(cb.lower(root.get("product").get("code")), pattern),
                cb.like(cb.lower(root.get("variant").get("sku")), pattern)
            );
        };
    };
}
