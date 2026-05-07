package com.crm.retail.common.response;

import com.crm.retail.common.exception.ErrorCode;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Map;

@Getter
@Builder
public class ApiErrorResponse {

    private int status;
    private String code;
    private String message;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime timestamp;

    private String path;
    private Map<String, String> errors;

    public static ApiErrorResponse of(ErrorCode code, String path) {
        return ApiErrorResponse.builder()
                .status(code.getHttpStatus().value())
                .code(code.getCode())
                .message(code.getMessage())
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();
    }

    public static ApiErrorResponse ofValidation(Map<String, String> errors, String path) {
        return ApiErrorResponse.builder()
                .status(400)
                .code("COMMON_400")
                .message("Validation failed")
                .timestamp(LocalDateTime.now())
                .path(path)
                .errors(errors)
                .build();
    }
}
