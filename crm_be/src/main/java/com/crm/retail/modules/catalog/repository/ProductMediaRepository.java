package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.ProductMedia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductMediaRepository extends JpaRepository<ProductMedia, String> {

    List<ProductMedia> findByProductIdOrderBySortOrderAsc(String productId);
    
    void deleteByProductId(String productId);
}
