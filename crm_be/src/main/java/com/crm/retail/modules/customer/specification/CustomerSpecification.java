package com.crm.retail.modules.customer.specification;

import org.springframework.data.jpa.domain.Specification;

import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.entity.Customer;

public class CustomerSpecification {

    public static Specification<Customer> withKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.isEmpty()) {
                return cb.conjunction();
            }
            return cb.or(
                cb.like(cb.lower(root.get("fullName")), "%" + keyword.toLowerCase() + "%"),
                cb.like(cb.lower(root.get("code")), "%" + keyword.toLowerCase() + "%"),
                cb.like(cb.lower(root.get("email")), "%" + keyword.toLowerCase() + "%"),
                cb.like(cb.lower(root.get("phone")), "%" + keyword.toLowerCase() + "%")
            );
        };
    }

    public static Specification<Customer> withCustomerType(String customerType) {
        // customerType was removed from Customer schema; keep method for API compatibility.
        return (root, query, cb) -> cb.conjunction();
    }

    public static Specification<Customer> withStatus(String status) {
        return (root, query, cb) -> {
            if (status == null || status.isEmpty()) {
                return cb.conjunction();
            }
            try {
                return cb.equal(root.get("status"), CustomerStatus.valueOf(status.toUpperCase()));
            } catch (IllegalArgumentException e) {
                return cb.conjunction();
            }
        };
    }

    public static Specification<Customer> notDeleted(boolean includeDeleted) {
        if (includeDeleted) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> cb.notEqual(root.get("status"), CustomerStatus.DELETED);
    }

    public static Specification<Customer> all(String keyword, String customerType, String status, Boolean includeDeleted) {
        return Specification
            .where(notDeleted(includeDeleted != null && includeDeleted))
            .and(withKeyword(keyword))
            .and(withCustomerType(customerType))
            .and(withStatus(status));
    }
}
