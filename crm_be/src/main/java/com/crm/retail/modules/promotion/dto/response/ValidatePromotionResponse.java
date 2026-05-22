package com.crm.retail.modules.promotion.dto.response;

import java.math.BigDecimal;

public class ValidatePromotionResponse {
    private boolean valid;
    private String reason;
    private BigDecimal discountAmount;
    private BigDecimal finalAmount;

    public boolean isValid() { return valid; }
    public void setValid(boolean valid) { this.valid = valid; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
    public BigDecimal getFinalAmount() { return finalAmount; }
    public void setFinalAmount(BigDecimal finalAmount) { this.finalAmount = finalAmount; }
}
