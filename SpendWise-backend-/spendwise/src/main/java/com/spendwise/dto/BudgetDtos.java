package com.spendwise.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public final class BudgetDtos {
    private BudgetDtos() { }

    /** OK (< 80%), WARNING (80% - 100%), EXCEEDED (> 100%). */
    public enum WarningLevel { OK, WARNING, EXCEEDED }

    public record BudgetRequest(
            @NotNull(message = "Category is required")
            Long categoryId,

            @NotBlank(message = "Month is required")
            @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "Month must be in the format yyyy-MM, e.g. 2026-12")
            String month,

            @NotNull(message = "Budget amount is required")
            @Positive(message = "Budget amount must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Budget amount can have at most 2 decimal places")
            BigDecimal limitAmount
    ) { }

    public record BudgetUpdateRequest(
            @NotNull(message = "Budget amount is required")
            @Positive(message = "Budget amount must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Budget amount can have at most 2 decimal places")
            BigDecimal limitAmount
    ) { }

    /** Budget vs actual for one category in one month. */
    public record BudgetStatus(Long budgetId, Long categoryId, String categoryName, String month,
                               BigDecimal limitAmount, BigDecimal spent, BigDecimal remaining,
                               int percentUsed, WarningLevel level, String message) { }
}
