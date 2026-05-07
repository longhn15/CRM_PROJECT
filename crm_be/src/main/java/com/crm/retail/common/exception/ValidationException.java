package com.crm.retail.common.exception;

import lombok.Getter;

import java.util.Map;

@Getter
public class ValidationException extends AppException {

    private final Map<String, String> fieldErrors;

    public ValidationException(Map<String, String> errors) {
        super(ErrorCode.VALIDATION_FAILED);
        this.fieldErrors = errors;
    }
}
