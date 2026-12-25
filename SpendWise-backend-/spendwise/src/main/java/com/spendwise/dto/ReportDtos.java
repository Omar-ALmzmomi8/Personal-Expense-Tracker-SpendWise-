package com.spendwise.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Monthly report (US7). The front end draws the chart from "categories". */
public final class ReportDtos {
    private ReportDtos() { }

    public record CategoryLine(Long categoryId, String categoryName, BigDecimal spent,
                               BigDecimal budget, Integer percentUsed, BudgetDtos.WarningLevel level) { }

    public record MonthlyReport(String month, BigDecimal totalSpent, BigDecimal totalBudget,
                                List<CategoryLine> categories) { }

    public record ReminderResponse(Long id, LocalDate date, String message, boolean read) { }
}
