package com.crm.retail.modules.warehouse.specification;

import com.crm.retail.modules.warehouse.constant.GoodsReceiptStatus;
import com.crm.retail.modules.warehouse.entity.GoodsReceipt;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class GoodsReceiptSpecification {

    public static Specification<GoodsReceipt> hasCode(String code) {
        return (root, query, cb) -> {
            if (code == null || code.trim().isEmpty()) {
                return cb.conjunction();
            }
            String searchPattern = "%" + code.trim().toLowerCase() + "%";
            return cb.like(cb.lower(root.get("code")), searchPattern);
        };
    }

    public static Specification<GoodsReceipt> hasStoreId(String storeId) {
        return (root, query, cb) -> {
            if (storeId == null || storeId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("storeId"), storeId);
        };
    }

    public static Specification<GoodsReceipt> hasStatus(GoodsReceiptStatus status) {
        return (root, query, cb) -> {
            if (status == null) {
                return cb.conjunction();
            }
            return cb.equal(root.get("status"), status);
        };
    }

    public static Specification<GoodsReceipt> isBetweenDates(LocalDate startDate, LocalDate endDate) {
        return (root, query, cb) -> {
            if (startDate == null && endDate == null) {
                return cb.conjunction();
            }
            if (startDate != null && endDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
                return cb.between(root.get("receivedAt"), startDateTime, endDateTime);
            }
            if (startDate != null) {
                LocalDateTime startDateTime = startDate.atStartOfDay();
                return cb.greaterThanOrEqualTo(root.get("receivedAt"), startDateTime);
            }
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return cb.lessThanOrEqualTo(root.get("receivedAt"), endDateTime);
        };
    }
}
