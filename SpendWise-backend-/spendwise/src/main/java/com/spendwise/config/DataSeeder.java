package com.spendwise.config;

import com.spendwise.model.Category;
import com.spendwise.model.Role;
import com.spendwise.model.User;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/** On first start: creates the admin account and the default categories if they are missing. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final List<String> DEFAULT_CATEGORIES =
            List.of("Food", "Transport", "Entertainment", "Shopping", "Bills", "Health", "Other");

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(UserRepository userRepository, CategoryRepository categoryRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${spendwise.admin.email:admin@spendwise.local}") String adminEmail,
                      @Value("${spendwise.admin.password:Admin12345}") String adminPassword) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            userRepository.save(new User("Administrator", adminEmail, passwordEncoder.encode(adminPassword), Role.ADMIN));
            log.info("Admin account created: {}", adminEmail);
        }
        for (String name : DEFAULT_CATEGORIES) {
            if (!categoryRepository.existsDefaultByName(name)) {
                categoryRepository.save(new Category(name, true, null));
            }
        }
    }
}
