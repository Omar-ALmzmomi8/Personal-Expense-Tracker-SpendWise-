package com.spendwise.controller;

import com.spendwise.dto.BudgetDtos.BudgetRequest;
import com.spendwise.dto.BudgetDtos.BudgetStatus;
import com.spendwise.dto.BudgetDtos.BudgetUpdateRequest;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Clock;
import java.util.List;

/**
 * Monthly budgets per category (US2) with warning status (US5).
 * GET    /api/budgets?month=2026-12   - each budget with spent, remaining, percent and level
 * POST   /api/budgets
 * PUT    /api/budgets/{id}            - change the limit
 * DELETE /api/budgets/{id}
 */
@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;
    private final Clock clock;

    public BudgetController(BudgetService budgetService, Clock clock) {
        this.budgetService = budgetService;
        this.clock = clock;
    }

    @GetMapping
    public List<BudgetStatus> list(@AuthenticationPrincipal SecurityUser me,
                                   @RequestParam(required = false) String month) {
        return budgetService.statusForMonth(me.getId(), MonthParam.resolve(month, clock));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetStatus create(@AuthenticationPrincipal SecurityUser me, @Valid @RequestBody BudgetRequest request) {
        return budgetService.create(me.getId(), request);
    }

    @PutMapping("/{id}")
    public BudgetStatus update(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id,
                               @Valid @RequestBody BudgetUpdateRequest request) {
        return budgetService.update(me.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        budgetService.delete(me.getId(), id);
    }
}
