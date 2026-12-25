package com.spendwise;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.TimeZone;

/**
 * Entry point of the SpendWise back end.
 * Layers: controller (REST API) -> service (business logic) -> repository (database).
 */
@SpringBootApplication
@EnableScheduling
public class SpendWiseApplication {
    public static void main(String[] args) {
        // All dates ("today", "not in the future") follow Riyadh time, whatever the server zone is.
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Riyadh"));
        SpringApplication.run(SpendWiseApplication.class, args);
    }
}
