package com.crm.retail.modules.user.repository;

import com.crm.retail.modules.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    // Load user with role and permissions in a single query to avoid N+1
    @Query("SELECT u FROM User u JOIN FETCH u.role r LEFT JOIN FETCH r.rolePermissions rp LEFT JOIN FETCH rp.permission WHERE u.username = :username")
    Optional<User> findByUsernameWithPermissions(@Param("username") String username);

    Page<User> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
