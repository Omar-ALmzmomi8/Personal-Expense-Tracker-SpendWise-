package com.spendwise.controller;

import com.spendwise.dto.AuthDtos.RegisterRequest;
import com.spendwise.dto.AuthDtos.UserResponse;
import com.spendwise.security.SecurityUser;
import com.spendwise.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * POST /api/auth/register  - create an account (public)
 * GET  /api/auth/me        - login check: returns the logged-in user (send email/password with HTTP Basic)
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal SecurityUser me) {
        return userService.getProfile(me.getId());
    }
}
