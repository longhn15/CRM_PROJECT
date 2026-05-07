package com.crm.retail.modules.iam.repository;

import com.crm.retail.modules.iam.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface RoleRepository extends JpaRepository<Role, String>, JpaSpecificationExecutor<Role> {
    
    @Query("SELECT r FROM Role r WHERE r.code = :code AND r.deletedAt IS NULL")
    Optional<Role> findByCode(@Param("code") String code);

    @Query("SELECT COUNT(r) > 0 FROM Role r WHERE r.code = :code AND r.deletedAt IS NULL")
    boolean existsByCode(@Param("code") String code);

    List<Role> findAllByDeletedAtIsNull();
}
