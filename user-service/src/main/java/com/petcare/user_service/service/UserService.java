package com.petcare.user_service.service;

import com.petcare.user_service.dto.LoginRequest;
import com.petcare.user_service.dto.LoginResponse;
import com.petcare.user_service.dto.UserResponse;
import com.petcare.user_service.entity.Role;
import com.petcare.user_service.entity.User;
import com.petcare.user_service.entity.UserStatus;
import com.petcare.user_service.exception.InvalidCredentialsException;
import com.petcare.user_service.repository.UserRepository;
import com.petcare.user_service.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Register User
    public User registerUser(User user) {

        validateRegistration(user);
        user.setEmail(user.getEmail().trim());
        user.setName(user.getName().trim());

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalStateException("Email already registered");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Role.USER);
        user.setStatus(UserStatus.ACTIVE);
        user.setCreatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }

    private void validateRegistration(User user) {
        String name = user.getName() == null ? "" : user.getName().trim();
        String email = user.getEmail() == null ? "" : user.getEmail().trim();
        String phone = user.getPhone() == null ? "" : user.getPhone().trim();
        String password = user.getPassword() == null ? "" : user.getPassword();

        if (name.length() < 2 || name.length() > 60) {
            throw new IllegalArgumentException("Name must be between 2 and 60 characters");
        }
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$") || email.length() > 254) {
            throw new IllegalArgumentException("Enter a valid email address");
        }
        int digits = phone.replaceAll("\\D", "").length();
        if (digits < 10 || digits > 13) {
            throw new IllegalArgumentException("Enter a valid phone number with 10 to 13 digits");
        }
        if (password.length() < 8 || password.length() > 64
                || !password.matches(".*[a-z].*")
                || !password.matches(".*[A-Z].*")
                || !password.matches(".*[0-9].*")
                || !password.matches(".*[^A-Za-z0-9].*")) {
            throw new IllegalArgumentException(
                    "Password must be 8-64 characters with upper and lower case letters, a number and a special character");
        }
    }

    // Login User
    public LoginResponse loginUser(LoginRequest loginRequest) {

        if (loginRequest.getEmail() == null || loginRequest.getEmail().isBlank()
                || loginRequest.getPassword() == null || loginRequest.getPassword().isEmpty()) {
            throw new IllegalArgumentException("Email and password are required");
        }

        User user = userRepository.findByEmail(loginRequest.getEmail().trim())
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                loginRequest.getPassword(),
                user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password");
        }

        if (user.getStatus() == UserStatus.INACTIVE
                || user.getStatus() == UserStatus.REJECTED) {
            throw new InvalidCredentialsException(
                    "This account is disabled. Contact an administrator.");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        UserResponse userResponse = new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getStatus()
        );

        return new LoginResponse(token, userResponse);
    }

    // Get User Profile
    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }
    // Update User Profile
public User updateUser(Long id, User updatedUser) {

    User existingUser = userRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("User not found"));

    existingUser.setName(updatedUser.getName());
    existingUser.setPhone(updatedUser.getPhone());

    // Update password only if a new password is provided
    if (updatedUser.getPassword() != null
            && !updatedUser.getPassword().isBlank()) {

        existingUser.setPassword(
                passwordEncoder.encode(updatedUser.getPassword())
        );
    }

    return userRepository.save(existingUser);
}

    // Admin helpers
    public boolean isAdmin(String email) {
        return email != null && userRepository.findByEmail(email)
                .map(u -> u.getRole() == Role.ADMIN)
                .orElse(false);
    }

    public List<UserResponse> listUsers() {
        return userRepository.findAll().stream()
                .map(u -> new UserResponse(u.getId(), u.getName(), u.getEmail(),
                        u.getPhone(), u.getRole(), u.getStatus()))
                .toList();
    }

    public List<Long> listAdminIds() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.ADMIN)
                .map(User::getId)
                .toList();
    }

    public UserResponse updateStatus(Long id, UserStatus status) {
        User user = getUserById(id);
        user.setStatus(status);
        User saved = userRepository.save(user);
        return new UserResponse(saved.getId(), saved.getName(), saved.getEmail(),
                saved.getPhone(), saved.getRole(), saved.getStatus());
    }
}
