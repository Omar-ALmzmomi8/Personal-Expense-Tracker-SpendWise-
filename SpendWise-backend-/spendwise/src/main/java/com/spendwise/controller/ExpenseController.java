package com.spendwise.controller;

import com.spendwise.dto.ExpenseDtos.ExpenseRequest;
import com.spendwise.dto.ExpenseDtos.ExpenseResponse;
import com.spendwise.dto.ExpenseDtos.ExpenseSaveResponse;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Clock;
import java.util.List;

/**
 * Expenses of the logged-in user (US3, US4, Feature 9).
 * GET    /api/expenses?month=2026-12&categoryId=1
 * GET    /api/expenses/{id}
 * POST   /api/expenses
 * PUT    /api/expenses/{id}
 * DELETE /api/expenses/{id}
 */
@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;
    private final Clock clock;

    public ExpenseController(ExpenseService expenseService, Clock clock) {
        this.expenseService = expenseService;
        this.clock = clock;
    }

    @GetMapping
    public List<ExpenseResponse> list(@AuthenticationPrincipal SecurityUser me,
                                      @RequestParam(required = false) String month,
                                      @RequestParam(required = false) Long categoryId) {
        return expenseService.list(me.getId(), MonthParam.resolve(month, clock), categoryId);
    }

    @GetMapping("/{id}")
    public ExpenseResponse get(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        return expenseService.getOne(me.getId(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseSaveResponse create(@AuthenticationPrincipal SecurityUser me,
                                      @Valid @RequestBody ExpenseRequest request) {
        return expenseService.create(me.getId(), request);
    }

    @PutMapping("/{id}")
    public ExpenseSaveResponse update(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id,
                                      @Valid @RequestBody ExpenseRequest request) {
        return expenseService.update(me.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        expenseService.delete(me.getId(), id);
    }
}
