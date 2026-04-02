package com.crm.retail.modules.promotion.repository;

import com.crm.retail.modules.promotion.entity.Promotion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

public interface PromotionRepository extends JpaRepository<Promotion, Long> {

    boolean existsByPromotionCode(String promotionCode);

    Optional<Promotion> findByPromotionCode(String code);

    Page<Promotion> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Find active promotion valid for the given subtotal
    @Query("SELECT p FROM Promotion p WHERE p.promotionCode = :code " +
           "AND p.status = 'ACTIVE' " +
           "AND p.startAt <= :now AND p.endAt >= :now " +
           "AND p.minOrderValue <= :subtotal")
    Optional<Promotion> findValidPromotion(@Param("code") String code,
                                           @Param("now") LocalDateTime now,
                                           @Param("subtotal") BigDecimal subtotal);
}
