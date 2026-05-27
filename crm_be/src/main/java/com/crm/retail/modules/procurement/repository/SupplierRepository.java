package com.crm.retail.modules.procurement.repository;

import com.crm.retail.modules.procurement.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, String>, JpaSpecificationExecutor<Supplier> {
    java.util.Optional<Supplier> findByCode(String code);
    boolean existsByCode(String code);
    boolean existsByPhone(String phone);
    boolean existsByEmail(String email);
    boolean existsByCodeAndIdNot(String code, String id);
    boolean existsByPhoneAndIdNot(String phone, String id);
    boolean existsByEmailAndIdNot(String email, String id);
}
