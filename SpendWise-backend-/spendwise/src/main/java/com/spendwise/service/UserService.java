package com.spendwise.service;

import com.spendwise.dto.AuthDtos.RegisterRequest;
import com.spendwise.dto.AuthDtos.UserResponse;
import com.spendwise.exception.BusinessRuleException;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.Role;
import com.spendwise.model.User;
import com.spendwise.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/** Registration and account management (US1, US8). */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /** Creates a normal USER account. Email must be unique; password is stored hashed. */
    @Transactional
    public UserResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }
        User user = new User(req.name().trim(), email, passwordEncoder.encode(req.password()), Role.USER);
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        return UserResponse.from(findUser(userId));
    }

    /** Admin: list all accounts. */
    @Transactional(readOnly = true)
    public List<UserResponse> listAll() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    /** Admin: activate or deactivate an account. An admin cannot deactivate themselves. */
    @Transactional
    public UserResponse setActive(Long adminId, Long targetUserId, boolean active) {
        if (adminId.equals(targetUserId) && !active) {
            throw new BusinessRuleException("You cannot deactivate your own account");
        }
        User user = findUser(targetUserId);
        user.setActive(active);
        return UserResponse.from(user);
    }

    /** Used by other services to load the owner entity. */
    public User findUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
    }
}
