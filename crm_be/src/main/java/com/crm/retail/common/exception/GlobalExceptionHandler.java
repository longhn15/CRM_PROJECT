package com.crm.retail.common.exception;

import com.crm.retail.common.response.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.stream.Collectors;

import lombok.extern.slf4j.Slf4j;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiErrorResponse> handle(AppException ex, HttpServletRequest req) {
        ErrorCode code = ex.getErrorCode();

        ApiErrorResponse body = ex.getCustomMessage() != null
                ? ApiErrorResponse.builder()
                    .status(code.getHttpStatus().value())
                    .code(code.getCode())
                    .message(ex.getCustomMessage())
                    .timestamp(LocalDateTime.now())
                    .path(req.getRequestURI())
                    .build()
                : ApiErrorResponse.of(code, req.getRequestURI());

        log.error("AppException: [{} - {}] at path: {}", code.getCode(), body.getMessage(), req.getRequestURI());
        return ResponseEntity.status(code.getHttpStatus()).body(body);
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleBusinessValidation(
            ValidationException ex, HttpServletRequest req) {

        log.warn("ValidationException: {} at path: {}", ex.getFieldErrors(), req.getRequestURI());
        return ResponseEntity.badRequest()
                .body(ApiErrorResponse.ofValidation(ex.getFieldErrors(), req.getRequestURI()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleDtoValidation(
            MethodArgumentNotValidException ex, HttpServletRequest req) {

        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        e -> e.getDefaultMessage() != null ? e.getDefaultMessage() : "Invalid value",
                        (a, b) -> a
                ));

        log.warn("MethodArgumentNotValidException: {} at path: {}", errors, req.getRequestURI());
        return ResponseEntity.badRequest()
                .body(ApiErrorResponse.ofValidation(errors, req.getRequestURI()));
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMediaTypeNotSupported(
            HttpMediaTypeNotSupportedException ex, HttpServletRequest req) {
        log.warn("HttpMediaTypeNotSupportedException at path: {}: {}", req.getRequestURI(), ex.getMessage());
        ApiErrorResponse body = ApiErrorResponse.builder()
                .status(415)
                .code("SYS_001")
                .message("Định dạng dữ liệu không được hỗ trợ: " + ex.getContentType())
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(415).body(body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleMessageNotReadable(
            HttpMessageNotReadableException ex, HttpServletRequest req) {
        log.warn("HttpMessageNotReadableException at path: {}: {}", req.getRequestURI(), ex.getMessage());
        ApiErrorResponse body = ApiErrorResponse.builder()
                .status(400)
                .code("SYS_002")
                .message("Dữ liệu gửi lên không hợp lệ hoặc sai cấu trúc JSON")
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(400).body(body);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex, HttpServletRequest req) {
        log.warn("HttpRequestMethodNotSupportedException at path: {}: {}", req.getRequestURI(), ex.getMessage());
        ApiErrorResponse body = ApiErrorResponse.builder()
                .status(405)
                .code("SYS_003")
                .message("Phương thức " + ex.getMethod() + " không được hỗ trợ cho đường dẫn này")
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(405).body(body);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDenied(
            AccessDeniedException ex, HttpServletRequest req) {
        log.warn("AccessDeniedException at path: {}: {}", req.getRequestURI(), ex.getMessage());
        ApiErrorResponse body = ApiErrorResponse.builder()
                .status(403)
                .code("AUTH_002")
                .message("Bạn không có quyền truy cập vào tài nguyên này.")
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(403).body(body);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGeneral(Exception ex, HttpServletRequest req) {
        log.error("Uncaught Exception at path: {}", req.getRequestURI(), ex);
        return ResponseEntity.status(500)
                .body(ApiErrorResponse.of(ErrorCode.INTERNAL_SERVER_ERROR, req.getRequestURI()));
    }
}
