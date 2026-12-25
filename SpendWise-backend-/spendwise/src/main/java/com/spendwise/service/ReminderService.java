package com.spendwise.service;

import com.spendwise.dto.ReportDtos.ReminderResponse;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.Reminder;
import com.spendwise.model.User;
import com.spendwise.repository.ExpenseRepository;
import com.spendwise.repository.ReminderRepository;
import com.spendwise.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

/** Evening reminder to record the day's expenses (US9, scenario step 4). */
@Service
public class ReminderService {

    private static final Logger log = LoggerFactory.getLogger(ReminderService.class);

    private final ReminderRepository reminderRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;
    private final Clock clock;

    public ReminderService(ReminderRepository reminderRepository, UserRepository userRepository,
                           ExpenseRepository expenseRepository, Clock clock) {
        this.reminderRepository = reminderRepository;
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
        this.clock = clock;
    }

    /** Runs every evening (21:00 Riyadh by default) and creates one reminder per active user. */
    @Scheduled(cron = "${spendwise.reminder.cron}", zone = "${spendwise.reminder.zone}")
    @Transactional
    public int sendDailyReminders() {
        LocalDate today = LocalDate.now(clock);
        int created = 0;
        for (User user : userRepository.findByActiveTrue()) {
            if (reminderRepository.existsByUserIdAndReminderDate(user.getId(), today)) {
                continue;   // never send twice on the same day
            }
            boolean recordedToday = expenseRepository.existsByUserIdAndExpenseDate(user.getId(), today);
            String msg = recordedToday
                    ? "Good job recording today's expenses! Did you forget any other purchase?"
                    : "You have not recorded any expenses today. Take a minute to add what you spent.";
            reminderRepository.save(new Reminder(user, today, msg));
            created++;
        }
        log.info("Daily reminders created: {}", created);
        return created;
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> unread(Long userId) {
        return reminderRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId).stream()
                .map(r -> new ReminderResponse(r.getId(), r.getReminderDate(), r.getMessage(), r.isRead()))
                .toList();
    }

    @Transactional
    public void markRead(Long userId, Long reminderId) {
        Reminder r = reminderRepository.findById(reminderId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder", reminderId));
        if (!r.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Not the owner of this reminder");
        }
        r.setRead(true);
    }
}
