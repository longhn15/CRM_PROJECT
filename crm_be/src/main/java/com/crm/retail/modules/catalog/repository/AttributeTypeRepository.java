package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.AttributeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AttributeTypeRepository extends JpaRepository<AttributeType, String> {
    Optional<AttributeType> findByCode(String code);
    boolean existsByCode(String code);
}
