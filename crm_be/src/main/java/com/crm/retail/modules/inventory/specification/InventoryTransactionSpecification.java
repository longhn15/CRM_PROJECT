package com.crm.retail.modules.inventory.specification;

import com.crm.retail.modules.inventory.constant.InventoryTransactionType;
import com.crm.retail.modules.inventory.entity.InventoryTransaction;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class InventoryTransactionSpecification {

    public static Specification<InventoryTransaction> fetchVariantProductAndUnit() {
        return (root, query, cb) -> {
            Class<?> clazz = query.getResultType();
            if (clazz != Long.class && clazz != long.class) {
                var variantFetch = root.fetch("variant", jakarta.persistence.criteria.JoinType.LEFT);
                var productFetch = variantFetch.fetch("product", jakarta.persistence.criteria.JoinType.LEFT);
                productFetch.fetch("unit", jakarta.persistence.criteria.JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    public static Specification<InventoryTransaction> hasStoreId(String storeId) {
        return (root, query, cb) -> {
            if (storeId == null || storeId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("storeId"), storeId);
        };
    }

    public static Specification<InventoryTransaction> hasVariantId(String variantId) {
        return (root, query, cb) -> {
            if (variantId == null || variantId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("variantId"), variantId);
        };
    }

    public static Specification<InventoryTransaction> hasTransactionType(InventoryTransactionType type) {
        return (root, query, cb) -> {
            if (type == null) {
                return cb.conjunction();
            }
            return cb.equal(root.get("transactionType"), type);
        };
    }

    public static Specification<InventoryTransaction> isBetweenDates(LocalDate startDate, LocalDate endDate) {
        return (root, query, cb) -> {
            if (startDate == null && endDate == null) {
                return cb.conjunction();
            }
            if (startDate != null && endDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
                return cb.between(root.get("createdAt"), startDateTime, endDateTime);
            }
            if (startDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                return cb.greaterThanOrEqualTo(root.get("createdAt"), startDateTime);
            }
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return cb.lessThanOrEqualTo(root.get("createdAt"), endDateTime);
        };
    }

    public static Specification<InventoryTransaction> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return cb.conjunction();
            }
            String searchPattern = "%" + keyword.trim().toLowerCase() + "%";
            
            var batchPredicate = cb.like(cb.lower(root.get("batchCode")), searchPattern);
            var refPredicate = cb.like(cb.lower(root.get("refId")), searchPattern);
            
            var variantJoin = root.join("variant", jakarta.persistence.criteria.JoinType.LEFT);
            var skuPredicate = cb.like(cb.lower(variantJoin.get("sku")), searchPattern);
            var namePredicate = cb.like(cb.lower(variantJoin.get("name")), searchPattern);
            
            return cb.or(batchPredicate, refPredicate, skuPredicate, namePredicate);
        };
    }
}
