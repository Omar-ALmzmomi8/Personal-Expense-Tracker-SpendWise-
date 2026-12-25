package com.spendwise.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/** One shared clock in Riyadh time. Injecting it (instead of calling now()) makes the logic testable. */
@Configuration
public class ClockConfig {
    @Bean
    public Clock clock(@Value("${spendwise.reminder.zone:Asia/Riyadh}") String zone) {
        return Clock.system(ZoneId.of(zone));
    }
}
