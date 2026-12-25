package com.spendwise.controller;

import com.spendwise.dto.ReportDtos.MonthlyReport;
import com.spendwise.dto.ReportDtos.ReminderResponse;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.ReminderService;
import com.spendwise.service.ReportService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Clock;
import java.util.List;

/**
 * GET   /api/reports/monthly?month=2026-12  - totals per category, budget vs actual (US7)
 * GET   /api/reminders                      - my unread evening reminders (US9)
 * PATCH /api/reminders/{id}/read            - mark a reminder as read
 */
@RestController
@RequestMapping("/api")
public class ReportController {

    private final ReportService reportService;
    private final ReminderService reminderService;
    private final Clock clock;

    public ReportController(ReportService reportService, ReminderService reminderService, Clock clock) {
        this.reportService = reportService;
        this.reminderService = reminderService;
        this.clock = clock;
    }

    @GetMapping("/reports/monthly")
    public MonthlyReport monthly(@AuthenticationPrincipal SecurityUser me,
                                 @RequestParam(required = false) String month) {
        return reportService.monthly(me.getId(), MonthParam.resolve(month, clock));
    }

    @GetMapping("/reminders")
    public List<ReminderResponse> reminders(@AuthenticationPrincipal SecurityUser me) {
        return reminderService.unread(me.getId());
    }

    @PatchMapping("/reminders/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        reminderService.markRead(me.getId(), id);
    }
}
