package com.crm.retail.modules.iam.repository;

import com.crm.retail.modules.iam.entity.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermission, String> {
    List<RolePermission> findByRoleId(String roleId);
    boolean existsByRoleIdAndPermissionId(String roleId, String permissionId);
    List<RolePermission> findByRoleIdIn(List<String> roleIds);
}
