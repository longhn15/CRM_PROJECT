package com.crm.retail.modules.promotion;

import com.crm.retail.modules.promotion.dto.request.CreatePromotionRequest;
import com.crm.retail.modules.promotion.dto.response.PromotionResponse;
import com.crm.retail.modules.promotion.entity.PromotionType;
import com.crm.retail.modules.promotion.service.PromotionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
public class PromotionServiceTest {

    @Autowired
    private PromotionService promotionService;

    @Test
    void createValidPercentPromotion() {
        CreatePromotionRequest req = new CreatePromotionRequest();
        req.setCode("PROMO10");
        req.setName("10% OFF");
        req.setType(PromotionType.PERCENT);
        req.setValue(new BigDecimal("10"));
        req.setStartAt(LocalDateTime.now().minusDays(1));
        req.setEndAt(LocalDateTime.now().plusDays(10));

        PromotionResponse r = promotionService.create(req);
        assertNotNull(r.getId());
        assertEquals("PROMO10", r.getCode());
    }

    @Test
    void rejectInvalidPercentOver100() {
        CreatePromotionRequest req = new CreatePromotionRequest();
        req.setCode("PROMO200");
        req.setName("200% OFF");
        req.setType(PromotionType.PERCENT);
        req.setValue(new BigDecimal("200"));

        assertThrows(IllegalArgumentException.class, () -> promotionService.create(req));
    }
}
