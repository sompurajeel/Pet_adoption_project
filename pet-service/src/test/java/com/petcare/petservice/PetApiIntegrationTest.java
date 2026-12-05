package com.petcare.petservice;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:petapi;DB_CLOSE_DELAY=-1", "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa", "spring.datasource.password=", "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect", "spring.jpa.hibernate.ddl-auto=create-drop", "eureka.client.enabled=false"})
@AutoConfigureMockMvc
class PetApiIntegrationTest {
    @Autowired MockMvc mvc;
    private String token(String role) {
        var key = Keys.hmacShaKeyFor("PetCarePlatformSecretKeyForJWT2026Secure".getBytes(StandardCharsets.UTF_8));
        return Jwts.builder().subject("tester@example.com").claim("role", role).issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 60000)).signWith(key).compact();
    }

    @Test void publicReadAndRoleProtectedWrites() throws Exception {
        mvc.perform(get("/api/pets")).andExpect(status().isOk());
        String body = "{\"name\":\"Milo\",\"species\":\"Cat\",\"breed\":\"Tabby\",\"ageInMonths\":18,\"gender\":\"Male\",\"shelterId\":4}";
        mvc.perform(post("/api/pets").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/pets").header("Authorization", "Bearer " + token("USER")).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
        mvc.perform(post("/api/pets").header("Authorization", "Bearer " + token("ADMIN")).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
    }
}
