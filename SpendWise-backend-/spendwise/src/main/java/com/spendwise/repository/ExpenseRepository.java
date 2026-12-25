package com.spendwise.repository;

import com.spendwise.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    /** Expense list with optional category filter (Feature 9). categoryId may be null. */
    @Query("""
           select e from Expense e join fetch e.category
           where e.user.id = :userId
             and e.expenseDate between :from and :to
             and (:categoryId is null or e.category.id = :categoryId)
           order by e.expenseDate desc, e.id desc
           """)
    List<Expense> search(@Param("userId") Long userId,
                         @Param("from") LocalDate from,
                         @Param("to") LocalDate to,
                         @Param("categoryId") Long categoryId);

    /** Total spent by a user in one category between two dates (used for budget warnings). */
    @Query("""
           select coalesce(sum(e.amount), cast(0 as BigDecimal)) from Expense e
           where e.user.id = :userId and e.category.id = :categoryId
             and e.expenseDate between :from and :to
           """)
    BigDecimal sumForCategory(@Param("userId") Long userId,
                              @Param("categoryId") Long categoryId,
                              @Param("from") LocalDate from,
                              @Param("to") LocalDate to);

    /** Totals grouped by category for the monthly report: rows of [categoryId, categoryName, total]. */
    @Query("""
           select e.category.id, e.category.name, sum(e.amount) from Expense e
           where e.user.id = :userId and e.expenseDate between :from and :to
           group by e.category.id, e.category.name
           """)
    List<Object[]> totalsByCategory(@Param("userId") Long userId,
                                    @Param("from") LocalDate from,
                                    @Param("to") LocalDate to);

    boolean existsByUserIdAndExpenseDate(Long userId, LocalDate date);

    boolean existsByCategoryId(Long categoryId);
}
