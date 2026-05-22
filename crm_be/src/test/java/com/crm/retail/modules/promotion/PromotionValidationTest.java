package com.crm.retail.modules.promotion;

import com.crm.retail.modules.promotion.dto.request.ValidatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.ValidatePromotionResponse;
import com.crm.retail.modules.promotion.entity.Promotion;
import com.crm.retail.modules.promotion.entity.PromotionType;
import com.crm.retail.modules.promotion.repository.PromotionRepository;
import com.crm.retail.modules.promotion.service.PromotionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
public class PromotionValidationTest {

    @Autowired
    private PromotionRepository promotionRepository;

    @Autowired
    private PromotionService promotionService;

    @BeforeEach
    void cleanup() { promotionRepository.deleteAll(); }

    @Test
    void fixedDiscountApplied() {
        Promotion p = new Promotion();
        p.setCode("FIX10");
        p.setName("Fix 10");
        p.setType(PromotionType.FIXED);
        p.setValue(new BigDecimal("10"));
        p.setActive(true);
        promotionRepository.save(p);

        ValidatePromotionRequest req = new ValidatePromotionRequest();
        req.setCode("FIX10");
        req.setSubtotal(new BigDecimal("50"));
        ValidatePromotionResponse r = promotionService.validatePromotion(req);
        assertTrue(r.isValid());
        assertEquals(0, r.getDiscountAmount().compareTo(new BigDecimal("10")));
    }

    @Test
    void percentDiscountAppliedAndCappedByMax() {
        Promotion p = new Promotion();
        p.setCode("PERC20");
        p.setName("20% OFF");
        p.setType(PromotionType.PERCENT);
        p.setValue(new BigDecimal("20"));
        p.setMaxDiscount(new BigDecimal("5"));
        p.setActive(true);
        promotionRepository.save(p);

        ValidatePromotionRequest req = new ValidatePromotionRequest();
        req.setCode("PERC20");
        req.setSubtotal(new BigDecimal("50"));
        ValidatePromotionResponse r = promotionService.validatePromotion(req);
        assertTrue(r.isValid());
        // 20% of 50 = 10, capped by maxDiscount 5
        assertEquals(0, r.getDiscountAmount().compareTo(new BigDecimal("5")));
    }

    @Test
    void expiredPromotionRejected() {
        Promotion p = new Promotion();
        p.setCode("OLD");
        p.setName("Old");
        p.setType(PromotionType.FIXED);
        p.setValue(new BigDecimal("5"));
        p.setEndAt(LocalDateTime.now().minusDays(1));
        p.setActive(true);
        promotionRepository.save(p);

        ValidatePromotionRequest req = new ValidatePromotionRequest();
        req.setCode("OLD");
        req.setSubtotal(new BigDecimal("100"));
        ValidatePromotionResponse r = promotionService.validatePromotion(req);
        assertFalse(r.isValid());
        assertEquals("expired", r.getReason());
    }

    @Test
    void inactivePromotionRejected() {
        Promotion p = new Promotion();
        p.setCode("OFF");
        p.setName("Off");
        p.setType(PromotionType.FIXED);
        p.setValue(new BigDecimal("5"));
        p.setActive(false);
        promotionRepository.save(p);

        ValidatePromotionRequest req = new ValidatePromotionRequest();
        req.setCode("OFF");
        req.setSubtotal(new BigDecimal("100"));
        ValidatePromotionResponse r = promotionService.validatePromotion(req);
        assertFalse(r.isValid());
        assertEquals("inactive", r.getReason());
    }

    @Test
    void minOrderNotMetRejected() {
        Promotion p = new Promotion();
        p.setCode("MIN50");
        p.setName("Min50");
        p.setType(PromotionType.FIXED);
        p.setValue(new BigDecimal("10"));
        p.setMinOrderValue(new BigDecimal("50"));
        p.setActive(true);
        promotionRepository.save(p);

        ValidatePromotionRequest req = new ValidatePromotionRequest();
        req.setCode("MIN50");
        req.setSubtotal(new BigDecimal("40"));
        ValidatePromotionResponse r = promotionService.validatePromotion(req);
        assertFalse(r.isValid());
        assertEquals("min_order_unmet", r.getReason());
    }
}
