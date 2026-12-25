package com.spendwise.controller;

import com.spendwise.dto.AuthDtos.UserResponse;
import com.spendwise.dto.CategoryDtos.CategoryRequest;
import com.spendwise.dto.CategoryDtos.CategoryResponse;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.CategoryService;
import com.spendwise.service.ReminderService;
import com.spendwise.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin-only endpoints (US8). Protected twice: by URL rule in SecurityConfig
 * and by @PreAuthorize here. A normal user gets 403 Forbidden.
 *
 * GET    /api/admin/users
 * PATCH  /api/admin/users/{id}/deactivate
 * PATCH  /api/admin/users/{id}/activate
 * GET    /api/admin/categories
 * POST   /api/admin/categories
 * PUT    /api/admin/categories/{id}
 * DELETE /api/admin/categories/{id}
 * POST   /api/admin/reminders/run      - trigger the evening reminder now (for the demo)
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final CategoryService categoryService;
    private final ReminderService reminderService;

    public AdminController(UserService userService, CategoryService categoryService, ReminderService reminderService) {
        this.userService = userService;
        this.categoryService = categoryService;
        this.reminderService = reminderService;
    }

    @GetMapping("/users")
    public List<UserResponse> users() {
        return userService.listAll();
    }

    @PatchMapping("/users/{id}/deactivate")
    public UserResponse deactivate(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        return userService.setActive(me.getId(), id, false);
    }

    @PatchMapping("/users/{id}/activate")
    public UserResponse activate(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        return userService.setActive(me.getId(), id, true);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> defaultCategories() {
        return categoryService.listDefaults();
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse createDefault(@Valid @RequestBody CategoryRequest request) {
        return categoryService.createDefault(request);
    }

    @PutMapping("/categories/{id}")
    public CategoryResponse renameDefault(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return categoryService.renameDefault(id, request);
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDefault(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        categoryService.delete(me.getId(), true, id);
    }

    @PostMapping("/reminders/run")
    public Map<String, Integer> runReminders() {
        return Map.of("remindersCreated", reminderService.sendDailyReminders());
    }
}
