package com.spendwise.exception;

/** Invalid value in a query/path parameter -> HTTP 400 with the field name. */
public class InvalidInputException extends RuntimeException {
    private final String field;

    public InvalidInputException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() { return field; }
}
