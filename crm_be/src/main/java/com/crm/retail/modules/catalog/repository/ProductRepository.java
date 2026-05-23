package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.Product;
import com.crm.retail.modules.catalog.constant.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, String>, JpaSpecificationExecutor<Product> {

    boolean existsByCode(String code);

    boolean existsByBarcode(String barcode);

    Optional<Product> findByCode(String code);

    boolean existsByCategoryIdAndDeletedAtIsNull(String categoryId);

    boolean existsByBrandIdAndDeletedAtIsNull(String brandId);

    boolean existsByUnitIdAndDeletedAtIsNull(String unitId);

    long countByStatusAndDeletedAtIsNull(ProductStatus status);

    @Override
    @EntityGraph(attributePaths = {"category", "brand", "unit", "mediaList", "mediaList.media"})
    Page<Product> findAll(Specification<Product> spec, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"category", "brand", "unit", "mediaList", "mediaList.media"})
    Optional<Product> findById(String id);

    @Query(value = """
        SELECT id FROM products
        WHERE MATCH(name, description) AGAINST(:keyword IN BOOLEAN MODE)
        """, nativeQuery = true)
    List<String> findIdsByFullText(@Param("keyword") String keyword);
}
