package com.crm.retail.common.util;

import jakarta.servlet.http.HttpServletRequest;

public final class RequestUtils {

    private RequestUtils() {
        // Utility class — no instantiation
    }

    /**
     * Extract client IP address from request.
     * Checks X-Forwarded-For header first, falls back to remoteAddr.
     */
    public static String extractIpAddress(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            // Take the first IP in the chain (client IP)
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
