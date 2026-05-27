package com.crm.retail.modules.catalog.repository;

import com.crm.retail.modules.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, String>, JpaSpecificationExecutor<Category> {
    @EntityGraph(attributePaths = {"parent"})
    java.util.Optional<Category> findById(String id);
    java.util.Optional<Category> findByCode(String code);
    boolean existsByCode(String code);
    boolean existsByParentIdAndDeletedAtIsNull(String parentId);
    @EntityGraph(attributePaths = {"parent"})
    List<Category> findAllByDeletedAtIsNull();
    @EntityGraph(attributePaths = {"parent"})
    List<Category> findAllByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.CategoryStatus status);
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
    long countByStatusAndDeletedAtIsNull(com.crm.retail.modules.catalog.constant.CategoryStatus status);
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT p FROM Category p INNER JOIN Category c ON p.id = c.parentId WHERE p.deletedAt IS NULL AND c.deletedAt IS NULL AND p.status = 'ACTIVE'")
    List<Category> findAllParentCategories();
}
