package com.crm.retail.modules.iam.repository;

import com.crm.retail.modules.iam.entity.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, String>, JpaSpecificationExecutor<Module> {
    boolean existsByCode(String code);
    Optional<Module> findByCode(String code);
    List<Module> findAllByDeletedAtIsNull();
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
}
