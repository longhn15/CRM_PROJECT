package com.crm.retail.common.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

@Documented
@Constraint(validatedBy = VNPhoneValidator.class)
@Target({FIELD, PARAMETER})
@Retention(RUNTIME)
public @interface ValidVNPhone {
    String message() default "Số điện thoại không hợp lệ (Phải đúng định dạng số điện thoại Việt Nam)";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
