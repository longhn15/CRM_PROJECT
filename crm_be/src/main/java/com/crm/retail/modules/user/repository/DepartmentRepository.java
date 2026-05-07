package com.crm.retail.modules.user.repository;

import com.crm.retail.modules.user.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, String>, JpaSpecificationExecutor<Department> {
    Optional<Department> findByCode(String code);
    boolean existsByCode(String code);
    java.util.List<Department> findAllByDeletedAtIsNull();
}
