package com.spendwise.exception;

/** Thrown when creating something that already exists (email, category, budget) -> HTTP 409. */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
