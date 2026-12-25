package com.spendwise.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * The single JSON shape for every error the API returns, e.g.
 * { "timestamp": "...", "status": 400, "error": "Bad Request",
 *   "message": "Validation failed", "path": "/api/expenses",
 *   "fieldErrors": { "amount": "Amount must be greater than zero" } }
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(LocalDateTime timestamp, int status, String error, String message,
                       String path, Map<String, String> fieldErrors) {

    public static ApiError of(int status, String error, String message, String path) {
        return new ApiError(LocalDateTime.now(), status, error, message, path, null);
    }
}
