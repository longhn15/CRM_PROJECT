package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, String>, JpaSpecificationExecutor<ProductVariant> {
    boolean existsBySku(String sku);
    boolean existsByBarcode(String barcode);

    @Query("SELECT pv FROM ProductVariant pv JOIN FETCH pv.product p LEFT JOIN FETCH p.unit u WHERE pv.id IN :ids")
    List<ProductVariant> findAllByIdsWithProductAndUnit(@Param("ids") Collection<String> ids);

    @Query("SELECT pv FROM ProductVariant pv JOIN FETCH pv.product p LEFT JOIN FETCH p.unit u WHERE LOWER(pv.sku) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(pv.name) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<ProductVariant> findByKeyword(@Param("keyword") String keyword);
}
