package com.crm.retail.modules.user.repository;

import com.crm.retail.modules.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String>, JpaSpecificationExecutor<User> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, String id);

    @Query("""
        SELECT DISTINCT u FROM User u
        LEFT JOIN FETCH u.userRoles ur
        LEFT JOIN FETCH ur.role r
        LEFT JOIN FETCH r.rolePermissions rp
        LEFT JOIN FETCH rp.permission
        LEFT JOIN FETCH u.userPermissions up
        LEFT JOIN FETCH up.permission
        WHERE u.username = :username
    """)
    Optional<User> findByUsernameWithPermissions(@Param("username") String username);

    @Query(
        value = "SELECT id FROM `users` " +
                "WHERE MATCH(username, email) " +
                "AGAINST(:keyword IN BOOLEAN MODE)",
        nativeQuery = true
    )
    List<String> findIdsByFullText(@Param("keyword") String keyword);
}
