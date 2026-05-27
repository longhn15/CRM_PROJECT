package com.crm.retail.modules.procurement.specification;

import com.crm.retail.modules.procurement.constant.PurchaseOrderStatus;
import com.crm.retail.modules.procurement.entity.PurchaseOrder;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class PurchaseOrderSpecification {

    public static Specification<PurchaseOrder> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return cb.conjunction();
            }
            String searchPattern = "%" + keyword.trim().toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("code")), searchPattern),
                cb.like(cb.lower(root.get("note")), searchPattern)
            );
        };
    }

    public static Specification<PurchaseOrder> hasStoreId(String storeId) {
        return (root, query, cb) -> {
            if (storeId == null || storeId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("store").get("id"), storeId);
        };
    }

    public static Specification<PurchaseOrder> hasSupplierId(String supplierId) {
        return (root, query, cb) -> {
            if (supplierId == null || supplierId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("supplier").get("id"), supplierId);
        };
    }

    public static Specification<PurchaseOrder> hasStatus(PurchaseOrderStatus status) {
        return (root, query, cb) -> {
            if (status == null) {
                return cb.conjunction();
            }
            return cb.equal(root.get("status"), status);
        };
    }

    public static Specification<PurchaseOrder> isBetweenDates(LocalDate startDate, LocalDate endDate) {
        return (root, query, cb) -> {
            if (startDate == null && endDate == null) {
                return cb.conjunction();
            }
            if (startDate != null && endDate != null) {
                return cb.between(root.get("orderDate"), startDate, endDate);
            }
            if (startDate != null) {
                return cb.greaterThanOrEqualTo(root.get("orderDate"), startDate);
            }
            return cb.lessThanOrEqualTo(root.get("orderDate"), endDate);
        };
    }

    public static Specification<PurchaseOrder> fetchAllRelationships() {
        return (root, query, cb) -> {
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("supplier", jakarta.persistence.criteria.JoinType.INNER);
                root.fetch("store", jakarta.persistence.criteria.JoinType.INNER);
                var itemsFetch = root.fetch("items", jakarta.persistence.criteria.JoinType.LEFT);
                var variantFetch = itemsFetch.fetch("variant", jakarta.persistence.criteria.JoinType.LEFT);
                var productFetch = variantFetch.fetch("product", jakarta.persistence.criteria.JoinType.LEFT);
                productFetch.fetch("unit", jakarta.persistence.criteria.JoinType.LEFT);
                
                query.distinct(true);
            }
            return cb.conjunction();
        };
    }
}
