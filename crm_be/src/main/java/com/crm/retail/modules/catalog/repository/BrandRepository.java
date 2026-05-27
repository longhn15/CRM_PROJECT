package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BrandRepository extends JpaRepository<Brand, String>, JpaSpecificationExecutor<Brand> {
    java.util.Optional<Brand> findByCode(String code);
    boolean existsByCode(String code);
    List<Brand> findAllByDeletedAtIsNull();
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
    long countByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.BrandStatus status);
}
