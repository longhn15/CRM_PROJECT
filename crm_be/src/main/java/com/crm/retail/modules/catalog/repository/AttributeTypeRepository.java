package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.AttributeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface AttributeTypeRepository extends JpaRepository<AttributeType, String>, JpaSpecificationExecutor<AttributeType> {
    Optional<AttributeType> findByCode(String code);
    boolean existsByCode(String code);
    Optional<AttributeType> findByCodeAndDeletedAtIsNull(String code);
    boolean existsByCodeAndDeletedAtIsNull(String code);
    List<AttributeType> findAllByDeletedAtIsNull();
}
