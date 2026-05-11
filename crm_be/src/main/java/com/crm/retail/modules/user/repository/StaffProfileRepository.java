package com.crm.retail.modules.user.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.crm.retail.modules.user.entity.StaffProfile;

@Repository
public interface StaffProfileRepository extends JpaRepository<StaffProfile, String>, JpaSpecificationExecutor<StaffProfile> {
    Optional<StaffProfile> findByEmployeeCode(String employeeCode);
    Optional<StaffProfile> findByUserId(String userId);
    boolean existsByEmployeeCode(String employeeCode);
    boolean existsByPhone(String phone);
    boolean existsByDepartmentIdAndDeletedAtIsNull(String departmentId);

    @Query(value = """
        SELECT id FROM staff_profiles 
        WHERE MATCH(full_name) AGAINST(:keyword IN BOOLEAN MODE)
        """, nativeQuery = true)
    List<String> findIdsByFullText(@Param("keyword") String keyword);
}
