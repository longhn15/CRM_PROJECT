package com.crm.retail.modules.iam.repository;

import com.crm.retail.modules.iam.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, String>, JpaSpecificationExecutor<Resource> {
    boolean existsByCode(String code);
    Optional<Resource> findByCode(String code);
    List<Resource> findAllByDeletedAtIsNull();
    List<Resource> findByModuleIdAndDeletedAtIsNull(String moduleId);
    boolean existsByModuleIdAndDeletedAtIsNull(String moduleId);
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
}
