package com.petcare.user_service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

import com.petcare.user_service.dto.LoginRequest;
import com.petcare.user_service.entity.Role;
import com.petcare.user_service.entity.User;
import com.petcare.user_service.entity.UserStatus;
import com.petcare.user_service.repository.UserRepository;
import com.petcare.user_service.security.JwtService;
import com.petcare.user_service.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceApplicationTests {
	@Mock UserRepository users;
	@Mock PasswordEncoder passwords;
	@Mock JwtService tokens;
	UserService service;

	@BeforeEach void setUp() { service = new UserService(users, passwords, tokens); }

	@Test void registrationAlwaysCreatesAnActiveUserRole() {
		User input = new User(); input.setName("Alex Doe"); input.setEmail("alex@example.com");
		input.setPhone("9876543210"); input.setPassword("Strong@123");
		when(users.existsByEmail("alex@example.com")).thenReturn(false);
		when(passwords.encode("Strong@123")).thenReturn("hashed-password");
		when(users.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

		User created = service.registerUser(input);

		assertEquals(Role.USER, created.getRole());
		assertEquals(UserStatus.ACTIVE, created.getStatus());
		assertEquals("hashed-password", created.getPassword());
	}

	@Test void loginSignsTheTokenWithTheAccountRole() {
		User admin = new User(); admin.setId(1L); admin.setName("Admin"); admin.setEmail("admin@example.com");
		admin.setPassword("hashed-password"); admin.setRole(Role.ADMIN); admin.setStatus(UserStatus.ACTIVE);
		LoginRequest request = new LoginRequest("admin@example.com", "Strong@123");
		when(users.findByEmail("admin@example.com")).thenReturn(java.util.Optional.of(admin));
		when(passwords.matches("Strong@123", "hashed-password")).thenReturn(true);
		when(tokens.generateToken("admin@example.com", "ADMIN", 1L)).thenReturn("signed-token");

		var result = service.loginUser(request);

		assertEquals("signed-token", result.getToken());
		assertEquals(Role.ADMIN, result.getUser().getRole());
		verify(tokens).generateToken("admin@example.com", "ADMIN", 1L);
	}

	@Test void jwtCarriesTheRoleClaim() {
		JwtService jwt = new JwtService();
		String token = jwt.generateToken("member@example.com", "USER");
		assertEquals("member@example.com", jwt.extractEmail(token));
		assertEquals("USER", jwt.extractRole(token));
	}
}
