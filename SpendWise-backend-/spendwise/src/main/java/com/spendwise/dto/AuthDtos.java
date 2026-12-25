package com.spendwise.dto;

import com.spendwise.model.Role;
import com.spendwise.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;


/** Request/response objects for registration and user data (US1, US8). */
public final class AuthDtos {
    private AuthDtos() { }

    public record RegisterRequest(
            @NotBlank(message = "Name is required")
            @Size(max = 100, message = "Name must be at most 100 characters")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Email format is invalid")
            @Size(max = 150, message = "Email must be at most 150 characters")
            String email,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters.")
            @Pattern(
            regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[\\x21-\\x7E]{8,64}$",
            message = "Password must contain English letters, numbers, and symbols only.")
            String password
    ) { }

    public record UserResponse(Long id, String name, String email, Role role, boolean active) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.isActive());
        }
    }
}
