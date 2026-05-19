package com.crm.retail.modules.customer.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import com.crm.retail.modules.customer.constant.CustomerStatus;
import com.crm.retail.modules.customer.entity.Customer;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, String>, JpaSpecificationExecutor<Customer> {
    @Override
    @EntityGraph(attributePaths = "addresses")
    Optional<Customer> findById(String id);

    Optional<Customer> findByCode(String code);
    Optional<Customer> findByEmail(String email);
    Optional<Customer> findTopByCodeStartingWithOrderByCodeDesc(String prefix);
    java.util.List<Customer> findAllByCodeStartingWith(String prefix);
    boolean existsByCode(String code);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByEmailAndIdNot(String email, String id);
    boolean existsByPhoneAndIdNot(String phone, String id);
    long countByStatus(CustomerStatus status);
}
