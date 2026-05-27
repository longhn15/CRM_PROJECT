package com.crm.retail.modules.store.repository;

import com.crm.retail.modules.store.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StoreRepository extends JpaRepository<Store, String>, JpaSpecificationExecutor<Store> {
    boolean existsByCode(String code);
    Optional<Store> findByCode(String code);
}
