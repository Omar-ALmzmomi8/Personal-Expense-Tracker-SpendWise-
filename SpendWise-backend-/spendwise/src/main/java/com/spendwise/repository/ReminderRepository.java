package com.spendwise.repository;

import com.spendwise.model.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findByUserIdAndReadFalseOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndReminderDate(Long userId, LocalDate date);
}
