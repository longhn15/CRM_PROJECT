package com.crm.retail.common.util;

public class StringUtil {

    private StringUtil() {
        throw new IllegalStateException("Utility class");
    }

    /**
     * Removes the soft delete prefix from a string value.
     * Example: "__deleted__1234567890__user@example.com" -> "user@example.com"
     *
     * @param value the string to process
     * @return the string without the deleted prefix, or the original string if no prefix is found
     */
    public static String removeDeletedPrefix(String value) {
        if (value != null && value.startsWith("__deleted__")) {
            return value.replaceAll("^__deleted__\\d+__", "");
        }
        return value;
    }
}
