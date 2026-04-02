package com.crm.retail.common.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Utility for generating unique business codes (e.g., CUS-20260402-001).
 * Combines a prefix, date, and a short random segment for human readability.
 */
public final class CodeGenerator {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final AtomicLong COUNTER = new AtomicLong();

    private CodeGenerator() {}

    /**
     * Generates a code like CUS-20260402-A1B2C3
     */
    public static String generate(String prefix) {
        String date = LocalDateTime.now().format(DATE_FMT);
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return prefix + "-" + date + "-" + suffix;
    }
}
