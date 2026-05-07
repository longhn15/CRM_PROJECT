package com.crm.retail.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.util.StringUtils;

public class VNPhoneValidator implements ConstraintValidator<ValidVNPhone, String> {

    // Regex for Vietnamese phone numbers: starts with 0, +84, or 84, followed by 3, 5, 7, 8, or 9, and exactly 8 digits.
    private static final String VN_PHONE_REGEX = "^(0|\\+84|84)[35789]\\d{8}$";

    @Override
    public void initialize(ValidVNPhone constraintAnnotation) {
    }

    @Override
    public boolean isValid(String phone, ConstraintValidatorContext context) {
        // null or empty is considered valid here to allow optional fields. 
        // Use @NotBlank in combination with @ValidVNPhone if the field is required.
        if (!StringUtils.hasText(phone)) {
            return true;
        }
        return phone.matches(VN_PHONE_REGEX);
    }
}
