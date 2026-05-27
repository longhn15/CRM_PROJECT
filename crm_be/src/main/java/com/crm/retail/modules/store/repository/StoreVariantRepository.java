package com.crm.retail.modules.store.repository;

import com.crm.retail.modules.store.entity.StoreVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StoreVariantRepository extends JpaRepository<StoreVariant, String>, JpaSpecificationExecutor<StoreVariant> {
    Optional<StoreVariant> findByStoreIdAndVariantId(String storeId, String variantId);
}
