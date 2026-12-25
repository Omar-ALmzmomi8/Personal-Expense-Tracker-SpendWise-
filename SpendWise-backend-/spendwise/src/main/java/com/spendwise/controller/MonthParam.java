package com.spendwise.controller;

import com.spendwise.exception.InvalidInputException;

import java.time.Clock;
import java.time.YearMonth;

/** Turns the optional "month" query parameter (yyyy-MM) into a YearMonth; defaults to the current month. */
final class MonthParam {
    private static final String PATTERN = "^\\d{4}-(0[1-9]|1[0-2])$";

    private MonthParam() { }

    static YearMonth resolve(String month, Clock clock) {
        if (month == null || month.isBlank()) {
            return YearMonth.now(clock);
        }
        if (!month.matches(PATTERN)) {
            throw new InvalidInputException("month", "Month must be in the format yyyy-MM, e.g. 2026-12");
        }
        return YearMonth.parse(month);
    }
}
