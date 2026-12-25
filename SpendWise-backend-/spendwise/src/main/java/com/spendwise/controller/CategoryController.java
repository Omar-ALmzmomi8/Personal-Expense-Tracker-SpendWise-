package com.spendwise.controller;

import com.spendwise.dto.CategoryDtos.CategoryRequest;
import com.spendwise.dto.CategoryDtos.CategoryResponse;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GET    /api/categories       - default categories + my own
 * POST   /api/categories       - create a private category
 * DELETE /api/categories/{id}  - delete my own category (if unused)
 */
@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> list(@AuthenticationPrincipal SecurityUser me) {
        return categoryService.listForUser(me.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@AuthenticationPrincipal SecurityUser me, @Valid @RequestBody CategoryRequest request) {
        return categoryService.createForUser(me.getId(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal SecurityUser me, @PathVariable Long id) {
        categoryService.delete(me.getId(), false, id);
    }
}
