package com.petcare.user_service.config;

import com.petcare.user_service.entity.Role;
import com.petcare.user_service.entity.User;
import com.petcare.user_service.entity.UserStatus;
import com.petcare.user_service.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

/**
 * Creates the first admin account on startup if no ADMIN exists yet.
 * Override the defaults with ADMIN_EMAIL / ADMIN_PASSWORD environment variables.
 */
@Configuration
public class AdminSeeder {

    @Bean
    CommandLineRunner seedAdmin(UserRepository users,
                                PasswordEncoder encoder,
                                @Value("${app.admin.email:admin@petcare.local}") String email,
                                @Value("${app.admin.password:Admin@12345}") String password) {
        return args -> {
            boolean adminExists = users.findAll().stream()
                    .anyMatch(u -> u.getRole() == Role.ADMIN);
            if (adminExists || users.existsByEmail(email)) {
                return;
            }
            User admin = new User();
            admin.setName("Administrator");
            admin.setEmail(email);
            admin.setPassword(encoder.encode(password));
            admin.setRole(Role.ADMIN);
            admin.setStatus(UserStatus.ACTIVE);
            admin.setCreatedAt(LocalDateTime.now());
            users.save(admin);
            System.out.println("Seeded admin account: " + email);
        };
    }
}
