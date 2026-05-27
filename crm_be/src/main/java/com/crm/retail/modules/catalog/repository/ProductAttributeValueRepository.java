package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.ProductAttributeValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductAttributeValueRepository extends JpaRepository<ProductAttributeValue, String> {
    List<ProductAttributeValue> findByProductId(String productId);

    java.util.Optional<ProductAttributeValue> findByProductIdAndAttributeTypeIdAndValue(String productId, String attributeTypeId, String value);
    boolean existsByAttributeTypeIdAndProductDeletedAtIsNull(String attributeTypeId);
}
