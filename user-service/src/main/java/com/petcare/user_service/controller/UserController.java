package com.petcare.user_service.controller;

import com.petcare.user_service.dto.LoginRequest;
import com.petcare.user_service.dto.LoginResponse;
import com.petcare.user_service.dto.UserResponse;
import com.petcare.user_service.entity.User;
import com.petcare.user_service.entity.UserStatus;
import com.petcare.user_service.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/users", "/api/v1/users"})
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Register
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(@RequestBody User user) {

        User registeredUser = userService.registerUser(user);

        return new ResponseEntity<>(
                toResponse(registeredUser),
                HttpStatus.CREATED
        );
    }

    // Login
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginUser(
            @RequestBody LoginRequest loginRequest) {

        LoginResponse response =
                userService.loginUser(loginRequest);

        return ResponseEntity.ok(response);
    }

    // Get User Profile
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long id, Authentication auth) {
        User user = userService.getUserById(id);
        if (!isAdmin(auth) && !user.getEmail().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own profile");
        }
        return ResponseEntity.ok(toResponse(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
        @PathVariable Long id,
        @RequestBody User user,
        Authentication auth) {

        User existing = userService.getUserById(id);
        if (!isAdmin(auth) && !existing.getEmail().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own profile");
        }
        User updatedUser = userService.updateUser(id, user);
        return ResponseEntity.ok(toResponse(updatedUser));
}

    // ---- Admin only ----

    @GetMapping
    public ResponseEntity<List<UserResponse>> listUsers(Authentication auth) {
        requireAdmin(auth);
        return ResponseEntity.ok(userService.listUsers());
    }

    @GetMapping("/admin-ids")
    public ResponseEntity<List<Long>> listAdminIds(Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return ResponseEntity.ok(userService.listAdminIds());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<UserResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam UserStatus status,
            Authentication auth) {
        requireAdmin(auth);
        return ResponseEntity.ok(userService.updateStatus(id, status));
    }

    private void requireAdmin(Authentication auth) {
        if (!isAdmin(auth)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private boolean isAdmin(Authentication auth) {
        return auth != null && userService.isAdmin(auth.getName());
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone(),
                user.getRole(), user.getStatus());
    }
}
