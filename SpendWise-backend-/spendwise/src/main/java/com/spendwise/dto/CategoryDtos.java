package com.spendwise.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.spendwise.model.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class CategoryDtos {
    private CategoryDtos() { }

    public record CategoryRequest(
            @NotBlank(message = "Category name is required")
            @Size(max = 60, message = "Category name must be at most 60 characters")
            String name
    ) { }

    public record CategoryResponse(Long id, String name, @JsonProperty("isDefault") boolean isDefault) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(c.getId(), c.getName(), c.isDefault());
        }
    }
}
