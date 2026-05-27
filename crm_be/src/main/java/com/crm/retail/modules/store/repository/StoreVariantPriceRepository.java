package com.crm.retail.modules.store.repository;

import com.crm.retail.modules.store.constant.StoreVariantPriceStatus;
import com.crm.retail.modules.store.entity.StoreVariantPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface StoreVariantPriceRepository extends JpaRepository<StoreVariantPrice, String>, JpaSpecificationExecutor<StoreVariantPrice> {

    List<StoreVariantPrice> findByStoreIdAndVariantIdAndDeletedAtIsNull(String storeId, String variantId);

    @Query("SELECT COUNT(p) > 0 FROM StoreVariantPrice p " +
           "WHERE p.store.id = :storeId " +
           "AND p.variant.id = :variantId " +
           "AND p.status = :status " +
           "AND p.deletedAt IS NULL " +
           "AND (:priceId IS NULL OR p.id <> :priceId) " +
           "AND (:endAt IS NULL OR p.startAt < :endAt) " +
           "AND (p.endAt IS NULL OR p.endAt > :startAt)")
    boolean existsOverlappingPrice(
            @Param("storeId") String storeId,
            @Param("variantId") String variantId,
            @Param("status") StoreVariantPriceStatus status,
            @Param("priceId") String priceId,
            @Param("startAt") LocalDateTime startAt,
            @Param("endAt") LocalDateTime endAt
    );
}
