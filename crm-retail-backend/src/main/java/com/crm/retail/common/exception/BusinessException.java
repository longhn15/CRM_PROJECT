package com.crm.retail.common.exception;

/**
 * Thrown when a business rule is violated (HTTP 400 Bad Request).
 * Use this for domain-level validation errors (e.g., duplicate email, invalid state transition).
 */
public class BusinessException extends RuntimeException {

    private final String errorCode;

    public BusinessException(String message) {
        super(message);
        this.errorCode = "BUSINESS_ERROR";
    }

    public BusinessException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
