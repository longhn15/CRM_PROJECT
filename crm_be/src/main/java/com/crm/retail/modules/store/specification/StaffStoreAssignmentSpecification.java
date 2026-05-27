package com.crm.retail.modules.store.specification;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import com.crm.retail.modules.store.entity.StaffStoreAssignment;
import com.crm.retail.modules.store.entity.Store;
import com.crm.retail.modules.user.entity.StaffProfile;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

public class StaffStoreAssignmentSpecification {

    public static Specification<StaffStoreAssignment> withAssociations() {
        return (root, query, cb) -> {
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("store", JoinType.LEFT);
                root.fetch("staff", JoinType.LEFT);
            }
            return cb.conjunction();
        };
    }

    public static Specification<StaffStoreAssignment> hasStoreId(String storeId) {
        return (root, query, cb) -> {
            if (storeId == null || storeId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("store").get("id"), storeId);
        };
    }

    public static Specification<StaffStoreAssignment> hasStaffId(String staffId) {
        return (root, query, cb) -> {
            if (staffId == null || staffId.trim().isEmpty()) {
                return cb.conjunction();
            }
            return cb.equal(root.get("staff").get("id"), staffId);
        };
    }

    public static Specification<StaffStoreAssignment> hasStatus(AssignmentStatus status) {
        return (root, query, cb) -> {
            if (status == null) {
                return cb.conjunction();
            }
            return cb.equal(root.get("status"), status);
        };
    }

    public static Specification<StaffStoreAssignment> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.trim().isEmpty()) {
                return cb.conjunction();
            }
            String pattern = "%" + keyword.trim().toLowerCase() + "%";

            Join<StaffStoreAssignment, Store> storeJoin = root.join("store", JoinType.LEFT);
            Join<StaffStoreAssignment, StaffProfile> staffJoin = root.join("staff", JoinType.LEFT);

            return cb.or(
                cb.like(cb.lower(storeJoin.get("name")), pattern),
                cb.like(cb.lower(storeJoin.get("code")), pattern),
                cb.like(cb.lower(staffJoin.get("fullName")), pattern),
                cb.like(cb.lower(staffJoin.get("employeeCode")), pattern)
            );
        };
    }
}
