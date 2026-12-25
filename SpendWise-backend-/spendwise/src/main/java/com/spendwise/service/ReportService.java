package com.spendwise.service;

import com.spendwise.dto.ReportDtos.CategoryLine;
import com.spendwise.dto.ReportDtos.MonthlyReport;
import com.spendwise.model.Budget;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.*;

/** Monthly report: total per category and budget vs actual (US7, Feature 7). */
@Service
public class ReportService {

    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetCalculator calculator;

    public ReportService(ExpenseRepository expenseRepository, BudgetRepository budgetRepository,
                         BudgetCalculator calculator) {
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
        this.calculator = calculator;
    }

    @Transactional(readOnly = true)
    public MonthlyReport monthly(Long userId, YearMonth month) {
        // 1) actual spending per category
        Map<Long, String> names = new HashMap<>();
        Map<Long, BigDecimal> spent = new HashMap<>();
        for (Object[] row : expenseRepository.totalsByCategory(userId, month.atDay(1), month.atEndOfMonth())) {
            Long id = (Long) row[0];
            names.put(id, (String) row[1]);
            spent.put(id, (BigDecimal) row[2]);
        }

        // 2) budgets of the month (a category can have a budget but no spending yet)
        Map<Long, BigDecimal> budgets = new HashMap<>();
        for (Budget b : budgetRepository.findByUserIdAndMonth(userId, month.toString())) {
            budgets.put(b.getCategory().getId(), b.getLimitAmount());
            names.putIfAbsent(b.getCategory().getId(), b.getCategory().getName());
        }

        // 3) merge into one line per category, largest spending first
        List<CategoryLine> lines = new ArrayList<>();
        for (Long id : names.keySet()) {
            BigDecimal s = spent.getOrDefault(id, BigDecimal.ZERO);
            BigDecimal limit = budgets.get(id);
            lines.add(new CategoryLine(id, names.get(id), s, limit,
                    limit == null ? null : calculator.percentUsed(s, limit),
                    limit == null ? null : calculator.level(s, limit)));
        }
        lines.sort(Comparator.comparing(CategoryLine::spent).reversed()
                .thenComparing(CategoryLine::categoryName));

        BigDecimal totalSpent = spent.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalBudget = budgets.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        return new MonthlyReport(month.toString(), totalSpent, totalBudget, lines);
    }
}
