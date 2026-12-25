package com.spendwise.service;

import com.spendwise.dto.BudgetDtos.BudgetStatus;
import com.spendwise.dto.ExpenseDtos.ExpenseRequest;
import com.spendwise.dto.ExpenseDtos.ExpenseResponse;
import com.spendwise.dto.ExpenseDtos.ExpenseSaveResponse;
import com.spendwise.exception.BusinessRuleException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.Category;
import com.spendwise.model.Expense;
import com.spendwise.repository.ExpenseRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

/** Expense management: add, edit, delete, list, filter (US3, US4, Feature 2 and 9). */
@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryService categoryService;
    private final BudgetService budgetService;
    private final UserService userService;
    private final Clock clock;

    public ExpenseService(ExpenseRepository expenseRepository, CategoryService categoryService,
                          BudgetService budgetService, UserService userService, Clock clock) {
        this.expenseRepository = expenseRepository;
        this.categoryService = categoryService;
        this.budgetService = budgetService;
        this.userService = userService;
        this.clock = clock;
    }

    /**
     * Saves a new expense and returns it together with the updated budget status
     * of its category, so the warning (80% / 100%) is shown right after saving.
     */
    @Transactional
    public ExpenseSaveResponse create(Long userId, ExpenseRequest req) {
        checkNotInFuture(req.expenseDate());
        Category category = categoryService.getUsableCategory(userId, req.categoryId());
        Expense expense = new Expense(userService.findUser(userId), category,
                req.amount(), req.expenseDate(), clean(req.note()));
        expenseRepository.saveAndFlush(expense);
        return withBudgetStatus(userId, expense);
    }

    /** Edits any field of an expense. Only the owner may edit it. */
    @Transactional
    public ExpenseSaveResponse update(Long userId, Long expenseId, ExpenseRequest req) {
        checkNotInFuture(req.expenseDate());
        Expense expense = findOwned(userId, expenseId);
        if (!expense.getCategory().getId().equals(req.categoryId())) {
            expense.setCategory(categoryService.getUsableCategory(userId, req.categoryId()));
        }
        expense.setAmount(req.amount());
        expense.setExpenseDate(req.expenseDate());
        expense.setNote(clean(req.note()));
        expenseRepository.flush();   // so the budget totals below include the change
        return withBudgetStatus(userId, expense);
    }

    /** Deletes an expense. Only the owner may delete it. Budget totals update automatically. */
    @Transactional
    public void delete(Long userId, Long expenseId) {
        expenseRepository.delete(findOwned(userId, expenseId));
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getOne(Long userId, Long expenseId) {
        return ExpenseResponse.from(findOwned(userId, expenseId));
    }

    /** Lists the user's expenses for one month, optionally filtered by category. */
    @Transactional(readOnly = true)
    public List<ExpenseResponse> list(Long userId, YearMonth month, Long categoryId) {
        return expenseRepository.search(userId, month.atDay(1), month.atEndOfMonth(), categoryId)
                .stream().map(ExpenseResponse::from).toList();
    }

    // ---------- helpers ----------

    private ExpenseSaveResponse withBudgetStatus(Long userId, Expense e) {
        BudgetStatus status = budgetService.statusFor(userId, e.getCategory().getId(),
                YearMonth.from(e.getExpenseDate()));
        return new ExpenseSaveResponse(ExpenseResponse.from(e), status);
    }

    /** Ownership check (US4): 404 if it does not exist, 403 if it belongs to someone else. */
    private Expense findOwned(Long userId, Long expenseId) {
        Expense e = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", expenseId));
        if (!e.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not the owner of this expense");
        }
        return e;
    }

    /** Second check with the Riyadh clock (the annotation uses the server's time zone). */
    private void checkNotInFuture(LocalDate date) {
        if (date.isAfter(LocalDate.now(clock))) {
            throw new BusinessRuleException("Date cannot be in the future");
        }
    }

    private static String clean(String note) {
        if (note == null) return null;
        String t = note.trim();
        return t.isEmpty() ? null : t;
    }
}
