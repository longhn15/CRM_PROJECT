package com.crm.retail.common.constant;

/**
 * Order lifecycle states.
 * Allowed transitions: DRAFT → CONFIRMED → PAID | CANCELLED
 */
public enum OrderStatus {
    DRAFT,
    CONFIRMED,
    PAID,
    CANCELLED
}
