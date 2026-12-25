package com.spendwise.service;

import com.spendwise.dto.BudgetDtos.WarningLevel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Pure budget arithmetic for US5, kept separate so it is easy to unit test.
 *   spent <  80% of limit            -> OK
 *   80% <= spent <= 100% of limit    -> WARNING
 *   spent >  100% of limit           -> EXCEEDED
 * Comparisons use exact BigDecimal values (not the rounded percent), so 100.4% is EXCEEDED.
 */
@Component
public class BudgetCalculator {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private final BigDecimal warningPercent;
    private final BigDecimal exceededPercent;

    public BudgetCalculator(@Value("${spendwise.budget.warning-percent:80}") int warningPercent,
                            @Value("${spendwise.budget.exceeded-percent:100}") int exceededPercent) {
        this.warningPercent = BigDecimal.valueOf(warningPercent);
        this.exceededPercent = BigDecimal.valueOf(exceededPercent);
    }

    /** Percentage of the limit that has been spent, rounded down so "80%" is never shown while still OK. */
    public int percentUsed(BigDecimal spent, BigDecimal limit) {
        if (limit.signum() <= 0) return 0;
        return spent.multiply(HUNDRED).divide(limit, 0, RoundingMode.DOWN).intValue();
    }

    public WarningLevel level(BigDecimal spent, BigDecimal limit) {
        BigDecimal spentTimes100 = spent.multiply(HUNDRED);
        if (spentTimes100.compareTo(limit.multiply(exceededPercent)) > 0) return WarningLevel.EXCEEDED;
        if (spentTimes100.compareTo(limit.multiply(warningPercent)) >= 0) return WarningLevel.WARNING;
        return WarningLevel.OK;
    }

    public String message(String categoryName, BigDecimal spent, BigDecimal limit) {
        return switch (level(spent, limit)) {
            case OK -> null;
            case WARNING -> String.format("You have used %d%% of your %s budget (%s of %s SAR).",
                    percentUsed(spent, limit), categoryName, money(spent), money(limit));
            case EXCEEDED -> String.format("You have exceeded your %s budget by %s SAR (%s of %s SAR).",
                    categoryName, money(spent.subtract(limit)), money(spent), money(limit));
        };
    }

    private static String money(BigDecimal v) {
        return v.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }
}
