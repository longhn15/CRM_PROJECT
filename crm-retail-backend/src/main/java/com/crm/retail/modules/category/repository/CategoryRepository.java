package com.crm.retail.modules.category.repository;

import com.crm.retail.modules.category.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByName(String name);
    List<Category> findByStatusOrderByNameAsc(String status);
    List<Category> findAllByOrderByNameAsc();
}
