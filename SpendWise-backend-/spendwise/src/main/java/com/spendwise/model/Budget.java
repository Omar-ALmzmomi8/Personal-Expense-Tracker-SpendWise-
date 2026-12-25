package com.spendwise.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

/**
 * Table "budgets": id, user_id, category_id, month, limit_amount.
 * Exactly one budget per (user, category, month) - enforced by a unique constraint.
 * Month is stored as text "yyyy-MM", e.g. "2026-12".
 */
@Entity
@Table(name = "budgets",
       uniqueConstraints = @UniqueConstraint(name = "uk_budget_user_cat_month",
                                             columnNames = {"user_id", "category_id", "budget_month"}))
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "budget_month", nullable = false, length = 7)
    private String month;

    @Column(name = "limit_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal limitAmount;

    protected Budget() { }

    public Budget(User user, Category category, String month, BigDecimal limitAmount) {
        this.user = user;
        this.category = category;
        this.month = month;
        this.limitAmount = limitAmount;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Category getCategory() { return category; }
    public String getMonth() { return month; }
    public BigDecimal getLimitAmount() { return limitAmount; }
    public void setLimitAmount(BigDecimal limitAmount) { this.limitAmount = limitAmount; }
}
