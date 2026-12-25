package com.spendwise.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spendwise.exception.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.config.Customizer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import java.io.IOException;

/**
 * Authentication: HTTP Basic over a stateless API (each request sends email + password).
 * Authorization: /api/admin/** needs ADMIN; everything else under /api needs a logged-in user.
 * Passwords are stored as BCrypt hashes, never in plain text.
 *
 * NOTE: this is the minimal setup the API needs to run. The data & security owner
 * can swap HTTP Basic for JWT later without changing any controller or service.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final ObjectMapper objectMapper;

    public SecurityConfig(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())           // stateless REST API, no session cookies
            .cors(cors -> { })                      // allow the front end (configured in WebConfig)
            .cors(Customizer.withDefaults())        // The rest of the csrf and authorizeHttpRequests settings remain as they are...
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
                .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll())
            .httpBasic(basic -> basic.authenticationEntryPoint(this::writeUnauthorized))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(this::writeUnauthorized)
                .accessDeniedHandler((req, res, e) -> writeError(res, req, 403, "Forbidden",
                        "Access denied: you do not have permission to perform this action")));
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private void writeUnauthorized(HttpServletRequest req, HttpServletResponse res,
                                   org.springframework.security.core.AuthenticationException e) throws IOException {
        String msg = (e instanceof DisabledException)
                ? "This account has been deactivated. Contact the administrator."
                : "Authentication required: invalid or missing email/password";
        writeError(res, req, 401, "Unauthorized", msg);
    }

    private void writeError(HttpServletResponse res, HttpServletRequest req,
                            int status, String error, String message) throws IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(res.getOutputStream(), ApiError.of(status, error, message, req.getRequestURI()));
    }

  
}
