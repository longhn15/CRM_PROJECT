package com.crm.retail.modules.store.specification;

import com.crm.retail.modules.store.constant.StoreStatus;
import com.crm.retail.modules.store.constant.StoreType;
import com.crm.retail.modules.store.entity.Store;
import org.springframework.data.jpa.domain.Specification;

public class StoreSpecification {

    public static Specification<Store> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Store> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Store> hasType(StoreType type) {
        return (root, query, cb) -> cb.equal(root.get("type"), type);
    }

    public static Specification<Store> hasStatus(StoreStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Store> hasProvince(String province) {
        return (root, query, cb) -> cb.equal(root.get("province"), province);
    }

    public static Specification<Store> hasDistrict(String district) {
        return (root, query, cb) -> cb.equal(root.get("district"), district);
    }

    public static Specification<Store> hasWard(String ward) {
        return (root, query, cb) -> cb.equal(root.get("ward"), ward);
    }

    public static Specification<Store> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Store> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
