package com.crm.retail.common.exception;

/**
 * Thrown when a user attempts an action they are not permitted to perform (HTTP 403 Forbidden).
 */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message);
    }
}
