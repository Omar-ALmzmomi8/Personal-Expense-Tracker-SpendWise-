package com.spendwise.service;

import com.spendwise.dto.CategoryDtos.CategoryRequest;
import com.spendwise.dto.CategoryDtos.CategoryResponse;
import com.spendwise.exception.BusinessRuleException;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.Category;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.ExpenseRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Categories (Feature 4, US3, US8).
 * - Default categories: created/renamed by the admin, visible to everyone.
 * - Private categories: created by a user, visible only to that user.
 */
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final UserService userService;

    public CategoryService(CategoryRepository categoryRepository, ExpenseRepository expenseRepository,
                           BudgetRepository budgetRepository, UserService userService) {
        this.categoryRepository = categoryRepository;
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listForUser(Long userId) {
        return categoryRepository.findVisibleToUser(userId).stream().map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listDefaults() {
        return categoryRepository.findDefaults().stream().map(CategoryResponse::from).toList();
    }

    /** User creates a private category. Name must not clash with a default or their own category. */
    @Transactional
    public CategoryResponse createForUser(Long userId, CategoryRequest req) {
        String name = req.name().trim();
        if (categoryRepository.existsDefaultByName(name) || categoryRepository.existsUserCategoryByName(userId, name)) {
            throw new DuplicateResourceException("A category named '" + name + "' already exists");
        }
        Category c = new Category(name, false, userService.findUser(userId));
        return CategoryResponse.from(categoryRepository.save(c));
    }

    /** Admin creates a default category (scenario step 7: "Education"). */
    @Transactional
    public CategoryResponse createDefault(CategoryRequest req) {
        String name = req.name().trim();
        if (categoryRepository.existsDefaultByName(name)) {
            throw new DuplicateResourceException("A default category named '" + name + "' already exists");
        }
        return CategoryResponse.from(categoryRepository.save(new Category(name, true, null)));
    }

    /** Admin renames a default category. */
    @Transactional
    public CategoryResponse renameDefault(Long categoryId, CategoryRequest req) {
        Category c = findById(categoryId);
        if (!c.isDefault()) {
            throw new BusinessRuleException("Only default categories can be edited here");
        }
        String name = req.name().trim();
        if (!c.getName().equalsIgnoreCase(name) && categoryRepository.existsDefaultByName(name)) {
            throw new DuplicateResourceException("A default category named '" + name + "' already exists");
        }
        c.setName(name);
        return CategoryResponse.from(c);
    }

    /**
     * Deletes a category. A user may delete only their own private categories; the admin may
     * delete default ones. A category that already has expenses or budgets cannot be deleted,
     * so no financial history is lost.
     */
    @Transactional
    public void delete(Long userId, boolean isAdmin, Long categoryId) {
        Category c = findById(categoryId);
        boolean ownsIt = !c.isDefault() && c.getUser().getId().equals(userId);
        boolean adminOnDefault = c.isDefault() && isAdmin;
        if (!ownsIt && !adminOnDefault) {
            throw new AccessDeniedException("Not allowed to delete this category");
        }
        if (expenseRepository.existsByCategoryId(categoryId) || budgetRepository.existsByCategoryId(categoryId)) {
            throw new BusinessRuleException("This category is used by expenses or budgets and cannot be deleted");
        }
        categoryRepository.delete(c);
    }

    /** Returns the category only if this user is allowed to use it (default or own). */
    @Transactional(readOnly = true)
    public Category getUsableCategory(Long userId, Long categoryId) {
        Category c = findById(categoryId);
        if (!c.isVisibleTo(userId)) {
            throw new BusinessRuleException("Category " + categoryId + " is not available to you");
        }
        return c;
    }

    private Category findById(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }
}
