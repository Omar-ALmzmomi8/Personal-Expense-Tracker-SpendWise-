package com.spendwise.exception;

/**
 * Thrown when a request is well-formed but breaks a business rule
 * (e.g. using another user's category, deleting a category that is in use) -> HTTP 422.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
