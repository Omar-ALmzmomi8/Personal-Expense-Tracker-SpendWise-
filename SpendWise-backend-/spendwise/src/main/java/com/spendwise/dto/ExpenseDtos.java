package com.spendwise.dto;

import com.spendwise.model.Expense;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Expense requests/responses. Validation rules implement US3 and US6. */
public final class ExpenseDtos {
    private ExpenseDtos() { }

    public record ExpenseRequest(
            @NotNull(message = "Amount is required")
            @Positive(message = "Amount must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Amount can have at most 2 decimal places")
            BigDecimal amount,

            @NotNull(message = "Category is required")
            Long categoryId,

            @NotNull(message = "Date is required")
            @PastOrPresent(message = "Date cannot be in the future")
            LocalDate expenseDate,

            @Size(max = 255, message = "Note must be at most 255 characters")
            String note
    ) { }

    public record ExpenseResponse(Long id, BigDecimal amount, Long categoryId, String categoryName,
                                  LocalDate expenseDate, String note) {
        public static ExpenseResponse from(Expense e) {
            return new ExpenseResponse(e.getId(), e.getAmount(), e.getCategory().getId(),
                    e.getCategory().getName(), e.getExpenseDate(), e.getNote());
        }
    }

    /**
     * Returned after create/update: the saved expense plus the budget status of its
     * category, so the front end can show the 80% / 100% warning immediately (US5).
     * budgetStatus is null when no budget is set for that category and month.
     */
    public record ExpenseSaveResponse(ExpenseResponse expense, BudgetDtos.BudgetStatus budgetStatus) { }
}
