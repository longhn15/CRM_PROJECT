package com.crm.retail.modules.iam.repository;

import com.crm.retail.modules.iam.entity.Action;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ActionRepository extends JpaRepository<Action, String>, JpaSpecificationExecutor<Action> {
    boolean existsByCode(String code);
    Optional<Action> findByCode(String code);
    List<Action> findAllByDeletedAtIsNull();
    long countByDeletedAtIsNull();
    long countByDeletedAtIsNotNull();
}
