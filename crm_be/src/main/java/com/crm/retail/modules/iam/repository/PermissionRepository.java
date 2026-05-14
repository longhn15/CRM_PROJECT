package com.crm.retail.modules.iam.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.crm.retail.modules.iam.entity.Permission;

@Repository
public interface PermissionRepository extends JpaRepository<Permission, String> {
    boolean existsByCode(String code);
    Optional<Permission> findByCode(String code);

    @Query("SELECT p FROM Permission p JOIN FETCH p.resource JOIN FETCH p.action WHERE p.deletedAt IS NULL")
    List<Permission> findAllByDeletedAtIsNull();

    @Query("SELECT p FROM Permission p " +
           "JOIN FETCH p.resource " +
           "JOIN FETCH p.action " +
           "WHERE p.resource.module.id = :moduleId AND p.deletedAt IS NULL")
    List<Permission> findAllByResourceModuleIdAndDeletedAtIsNull(@Param("moduleId") String moduleId);
    
    boolean existsByResourceIdAndDeletedAtIsNull(String resourceId);
    boolean existsByActionIdAndDeletedAtIsNull(String actionId);
    
    /**
     * Tìm permission theo resource + action (phải không bị xóa)
     */
    Optional<Permission> findByResourceIdAndActionIdAndDeletedAtIsNull(String resourceId, String actionId);
}
