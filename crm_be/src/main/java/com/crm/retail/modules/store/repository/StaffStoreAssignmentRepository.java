package com.crm.retail.modules.store.repository;

import com.crm.retail.modules.store.constant.AssignmentStatus;
import com.crm.retail.modules.store.entity.StaffStoreAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffStoreAssignmentRepository extends JpaRepository<StaffStoreAssignment, String>, JpaSpecificationExecutor<StaffStoreAssignment> {
    
    @Query("SELECT a FROM StaffStoreAssignment a JOIN FETCH a.store JOIN FETCH a.staff WHERE a.store.id = :storeId")
    List<StaffStoreAssignment> findByStoreId(@Param("storeId") String storeId);
    
    @Query("SELECT a FROM StaffStoreAssignment a JOIN FETCH a.store JOIN FETCH a.staff WHERE a.staff.id = :staffId")
    List<StaffStoreAssignment> findByStaffId(@Param("staffId") String staffId);
    
    @Query("SELECT a FROM StaffStoreAssignment a JOIN FETCH a.store JOIN FETCH a.staff WHERE a.store.id = :storeId AND a.staff.id = :staffId")
    Optional<StaffStoreAssignment> findByStoreIdAndStaffId(@Param("storeId") String storeId, @Param("staffId") String staffId);

    @Query("SELECT a FROM StaffStoreAssignment a JOIN FETCH a.store JOIN FETCH a.staff WHERE a.id = :id")
    Optional<StaffStoreAssignment> findByIdWithAssociations(@Param("id") String id);
    
    boolean existsByStoreIdAndStaffId(String storeId, String staffId);

    boolean existsByStaffIdAndStatus(String staffId, AssignmentStatus status);
}
