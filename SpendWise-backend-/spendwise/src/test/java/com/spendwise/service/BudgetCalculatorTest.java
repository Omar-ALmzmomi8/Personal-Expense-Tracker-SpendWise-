package com.spendwise.service;

import com.spendwise.dto.BudgetDtos.WarningLevel;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

/** Unit tests for the budget warning rules (US5). No Spring, no database. */
class BudgetCalculatorTest {

    private final BudgetCalculator calc = new BudgetCalculator(80, 100);
    private static BigDecimal d(String v) { return new BigDecimal(v); }

    @Test void below80IsOk() {
        assertEquals(WarningLevel.OK, calc.level(d("479.99"), d("600")));
        assertNull(calc.message("Food", d("100"), d("600")));
    }

    @Test void exactly80IsWarning() {
        assertEquals(WarningLevel.WARNING, calc.level(d("480"), d("600")));
    }

    @Test void exactly100IsStillWarning() {
        assertEquals(WarningLevel.WARNING, calc.level(d("600"), d("600")));
    }

    @Test void justAbove100IsExceeded() {
        assertEquals(WarningLevel.EXCEEDED, calc.level(d("600.01"), d("600")));
    }

    @Test void percentIsRoundedDown() {
        assertEquals(79, calc.percentUsed(d("479.99"), d("600")));
        assertEquals(85, calc.percentUsed(d("510"), d("600")));
        assertEquals(0, calc.percentUsed(d("0"), d("600")));
    }

    @Test void exceededMessageShowsOverAmount() {
        String msg = calc.message("Food", d("625"), d("600"));
        assertTrue(msg.contains("exceeded"));
        assertTrue(msg.contains("25.00"));
    }
}
