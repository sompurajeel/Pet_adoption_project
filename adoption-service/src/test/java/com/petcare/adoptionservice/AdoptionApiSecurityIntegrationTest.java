package com.petcare.adoptionservice;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:adoptions;DB_CLOSE_DELAY=-1", "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa", "spring.datasource.password=", "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect", "spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
class AdoptionApiSecurityIntegrationTest {
    @Autowired MockMvc mvc;

    private String token(String role, Long userId) {
        var key = Keys.hmacShaKeyFor("PetCarePlatformSecretKeyForJWT2026Secure".getBytes(StandardCharsets.UTF_8));
        return Jwts.builder().subject("tester@example.com").claim("role", role).claim("userId", userId)
                .issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + 60000)).signWith(key).compact();
    }

    @Test void limitsRequestListsByRoleAndAdopterIdentity() throws Exception {
        mvc.perform(get("/api/adoption-requests")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/adoption-requests").header("Authorization", "Bearer " + token("USER", 7L)))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/adoption-requests/adopter/8").header("Authorization", "Bearer " + token("USER", 7L)))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/adoption-requests/adopter/7").header("Authorization", "Bearer " + token("USER", 7L)))
                .andExpect(status().isOk());
        mvc.perform(get("/api/adoption-requests").header("Authorization", "Bearer " + token("ADMIN", 1L)))
                .andExpect(status().isOk());
    }
}
