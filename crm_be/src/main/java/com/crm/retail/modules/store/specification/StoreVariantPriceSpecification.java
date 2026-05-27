package com.crm.retail.modules.store.specification;

import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import com.crm.retail.modules.store.entity.StoreVariantPrice;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;

public class StoreVariantPriceSpecification {

    public static Specification<StoreVariantPrice> hasStoreId(String storeId) {
        return (root, query, cb) -> cb.equal(root.get("store").get("id"), storeId);
    }

    public static Specification<StoreVariantPrice> hasVariantId(String variantId) {
        return (root, query, cb) -> cb.equal(root.get("variant").get("id"), variantId);
    }

    public static Specification<StoreVariantPrice> hasStatus(StoreVariantPriceStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<StoreVariantPrice> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<StoreVariantPrice> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }

    public static Specification<StoreVariantPrice> isOverlappingTime(LocalDateTime fromDate, LocalDateTime toDate) {
        return (root, query, cb) -> {
            jakarta.persistence.criteria.Predicate predicate = cb.conjunction();
            
            if (toDate != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("startAt"), toDate));
            }
            
            if (fromDate != null) {
                jakarta.persistence.criteria.Predicate endAtNull = cb.isNull(root.get("endAt"));
                jakarta.persistence.criteria.Predicate endAtAfter = cb.greaterThanOrEqualTo(root.get("endAt"), fromDate);
                predicate = cb.and(predicate, cb.or(endAtNull, endAtAfter));
            }
            
            return predicate;
        };
    }

    public static Specification<StoreVariantPrice> fromDateAfter(LocalDateTime fromDate) {
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("startAt"), fromDate);
    }

    public static Specification<StoreVariantPrice> toDateBefore(LocalDateTime toDate) {
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.get("startAt"), toDate);
    }

    public static Specification<StoreVariantPrice> hasSellingPrice(java.math.BigDecimal sellingPrice) {
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("sellingPrice"), sellingPrice);
    }
}
