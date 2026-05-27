package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.Unit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UnitRepository extends JpaRepository<Unit, String>, JpaSpecificationExecutor<Unit> {
    java.util.Optional<Unit> findByCode(String code);
    boolean existsByCode(String code);
    List<Unit> findAllByDeletedAtIsNull();
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
    long countByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.UnitStatus status);
}
