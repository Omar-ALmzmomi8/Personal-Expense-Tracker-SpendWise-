package com.spendwise.service;

import com.spendwise.dto.BudgetDtos.BudgetRequest;
import com.spendwise.dto.BudgetDtos.BudgetStatus;
import com.spendwise.dto.BudgetDtos.BudgetUpdateRequest;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.Budget;
import com.spendwise.model.Category;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.ExpenseRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;

/** Monthly budgets per category (US2) and budget-vs-actual status (US5). */
@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryService categoryService;
    private final UserService userService;
    private final BudgetCalculator calculator;

    public BudgetService(BudgetRepository budgetRepository, ExpenseRepository expenseRepository,
                         CategoryService categoryService, UserService userService, BudgetCalculator calculator) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.categoryService = categoryService;
        this.userService = userService;
        this.calculator = calculator;
    }

    /** Creates a budget. Only one budget per user + category + month is allowed. */
    @Transactional
    public BudgetStatus create(Long userId, BudgetRequest req) {
        Category category = categoryService.getUsableCategory(userId, req.categoryId());
        budgetRepository.findByUserIdAndCategoryIdAndMonth(userId, category.getId(), req.month())
                .ifPresent(b -> {
                    throw new DuplicateResourceException("A budget for " + category.getName() + " in "
                            + req.month() + " already exists. Edit it instead.");
                });
        Budget saved = budgetRepository.save(
                new Budget(userService.findUser(userId), category, req.month(), req.limitAmount()));
        return toStatus(saved);
    }

    @Transactional
    public BudgetStatus update(Long userId, Long budgetId, BudgetUpdateRequest req) {
        Budget budget = findOwned(userId, budgetId);
        budget.setLimitAmount(req.limitAmount());
        return toStatus(budget);
    }

    @Transactional
    public void delete(Long userId, Long budgetId) {
        budgetRepository.delete(findOwned(userId, budgetId));
    }

    /** All budgets of a month with spent / remaining / percent / warning level. */
    @Transactional(readOnly = true)
    public List<BudgetStatus> statusForMonth(Long userId, YearMonth month) {
        return budgetRepository.findByUserIdAndMonth(userId, month.toString()).stream()
                .map(this::toStatus)
                .sorted(Comparator.comparingInt(BudgetStatus::percentUsed).reversed())
                .toList();
    }

    /** Status of one category's budget in a month, or null if no budget is set. */
    @Transactional(readOnly = true)
    public BudgetStatus statusFor(Long userId, Long categoryId, YearMonth month) {
        return budgetRepository.findByUserIdAndCategoryIdAndMonth(userId, categoryId, month.toString())
                .map(this::toStatus)
                .orElse(null);
    }

    private BudgetStatus toStatus(Budget b) {
        YearMonth ym = YearMonth.parse(b.getMonth());
        Long userId = b.getUser().getId();
        BigDecimal spent = expenseRepository.sumForCategory(userId, b.getCategory().getId(),
                ym.atDay(1), ym.atEndOfMonth());
        BigDecimal limit = b.getLimitAmount();
        String name = b.getCategory().getName();
        return new BudgetStatus(b.getId(), b.getCategory().getId(), name, b.getMonth(),
                limit, spent, limit.subtract(spent),
                calculator.percentUsed(spent, limit), calculator.level(spent, limit),
                calculator.message(name, spent, limit));
    }

    private Budget findOwned(Long userId, Long budgetId) {
        Budget b = budgetRepository.findById(budgetId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", budgetId));
        if (!b.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not the owner of this budget");
        }
        return b;
    }
}
