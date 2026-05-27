package com.crm.retail.modules.procurement.specification;

import com.crm.retail.modules.procurement.constant.SupplierStatus;
import com.crm.retail.modules.procurement.entity.Supplier;
import org.springframework.data.jpa.domain.Specification;

public class SupplierSpecification {

    public static Specification<Supplier> hasCode(String code) {
        return (root, query, cb) -> cb.like(root.get("code"), "%" + code + "%");
    }

    public static Specification<Supplier> hasName(String name) {
        return (root, query, cb) -> cb.like(root.get("name"), "%" + name + "%");
    }

    public static Specification<Supplier> hasStatus(SupplierStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Supplier> hasProvince(String province) {
        return (root, query, cb) -> cb.like(root.get("province"), "%" + province + "%");
    }

    public static Specification<Supplier> hasDistrict(String district) {
        return (root, query, cb) -> cb.like(root.get("district"), "%" + district + "%");
    }

    public static Specification<Supplier> hasWard(String ward) {
        return (root, query, cb) -> cb.like(root.get("ward"), "%" + ward + "%");
    }

    public static Specification<Supplier> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<Supplier> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
