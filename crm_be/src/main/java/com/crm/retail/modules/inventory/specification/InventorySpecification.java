package com.crm.retail.modules.inventory.specification;

import com.crm.retail.modules.inventory.entity.Inventory;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class InventorySpecification {

    public static Specification<Inventory> fetchVariantProductAndUnit() {
        return (root, query, cb) -> {
            Class<?> clazz = query.getResultType();
            if (clazz != Long.class && clazz != long.class) {
                root.fetch("store", jakarta.persistence.criteria.JoinType.LEFT);
                var variantFetch = root.fetch("variant", jakarta.persistence.criteria.JoinType.LEFT);
                var productFetch = variantFetch.fetch("product", jakarta.persistence.criteria.JoinType.LEFT);
                productFetch.fetch("unit", jakarta.persistence.criteria.JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    public static Specification<Inventory> hasStoreId(String storeId) {
        return (root, query, cb) -> {
            if (storeId == null || storeId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("storeId"), storeId);
        };
    }

    public static Specification<Inventory> hasExpiryFilter(String expiryFilter) {
        return (root, query, cb) -> {
            if (expiryFilter == null || expiryFilter.trim().isEmpty()) {
                return cb.conjunction();
            }
            LocalDate today = LocalDate.now();
            LocalDate infiniteDate = LocalDate.of(9999, 12, 31);
            
            switch (expiryFilter.trim().toUpperCase()) {
                case "NORMAL":
                    return cb.and(
                        cb.greaterThan(root.get("expiryDate"), today),
                        cb.notEqual(root.get("expiryDate"), infiniteDate)
                    );
                case "NEAR_EXPIRY":
                    return cb.and(
                        cb.greaterThan(root.get("expiryDate"), today),
                        cb.lessThanOrEqualTo(root.get("expiryDate"), today.plusDays(30))
                    );
                case "EXPIRED":
                    return cb.lessThanOrEqualTo(root.get("expiryDate"), today);
                case "NO_EXPIRY":
                    return cb.equal(root.get("expiryDate"), infiniteDate);
                default:
                    return cb.conjunction();
            }
        };
    }

    public static Specification<Inventory> hasStockFilter(String stockFilter) {
        return (root, query, cb) -> {
            if (stockFilter == null || stockFilter.trim().isEmpty()) {
                return cb.conjunction();
            }
            
            switch (stockFilter.trim().toUpperCase()) {
                case "IN_STOCK":
                    return cb.greaterThan(root.get("onHandQty"), 0);
                case "LOW_STOCK":
                    return cb.and(
                        cb.greaterThan(root.get("onHandQty"), 0),
                        cb.lessThanOrEqualTo(root.get("onHandQty"), 10)
                    );
                case "OUT_OF_STOCK":
                    return cb.lessThanOrEqualTo(root.get("onHandQty"), 0);
                default:
                    return cb.conjunction();
            }
        };
    }

    public static Specification<Inventory> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return cb.conjunction();
            }
            String searchPattern = "%" + keyword.trim().toLowerCase() + "%";
            
            var batchPredicate = cb.like(cb.lower(root.get("batchCode")), searchPattern);
            
            var variantJoin = root.join("variant", jakarta.persistence.criteria.JoinType.LEFT);
            var skuPredicate = cb.like(cb.lower(variantJoin.get("sku")), searchPattern);
            var namePredicate = cb.like(cb.lower(variantJoin.get("name")), searchPattern);
            
            return cb.or(batchPredicate, skuPredicate, namePredicate);
        };
    }
}
