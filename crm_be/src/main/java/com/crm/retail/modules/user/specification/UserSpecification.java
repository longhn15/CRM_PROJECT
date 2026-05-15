package com.crm.retail.modules.user.specification;

import com.crm.retail.modules.user.constant.UserStatus;
import com.crm.retail.modules.user.entity.User;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

public class UserSpecification {

    public static Specification<User> hasId(String id) {
        return (root, query, cb) -> cb.equal(root.get("id"), id);
    }

    public static Specification<User> hasStatus(UserStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<User> hasIdsIn(List<String> ids) {
        return (root, query, cb) -> root.get("id").in(ids);
    }

    public static Specification<User> hasRole(String roleId) {
        return (root, query, cb) -> {
            if (roleId == null || roleId.isEmpty()) return null;
            return cb.equal(root.join("userRoles").get("role").get("id"), roleId);
        };
    }

    public static Specification<User> usernameLike(String keyword) {
        return (root, query, cb) -> cb.like(root.get("username"), keyword + "%");
    }

    public static Specification<User> emailLike(String keyword) {
        return (root, query, cb) -> cb.like(root.get("email"), keyword + "%");
    }

    public static Specification<User> isNotDeleted() {
        return (root, query, cb) -> cb.isNull(root.get("deletedAt"));
    }

    public static Specification<User> isDeleted() {
        return (root, query, cb) -> cb.isNotNull(root.get("deletedAt"));
    }
}
