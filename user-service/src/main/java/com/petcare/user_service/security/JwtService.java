package com.petcare.user_service.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private static final String SECRET_KEY =
            "PetCarePlatformSecretKeyForJWT2026Secure";

    private final SecretKey key;

    public JwtService() {
        this(SECRET_KEY);
    }

    @Autowired
    public JwtService(@Value("${app.jwt.secret:PetCarePlatformSecretKeyForJWT2026Secure}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    private final long expirationTime = 1000 * 60 * 60; // 1 hour

    public String generateToken(String email) {
        return generateToken(email, "USER");
    }

    public String generateToken(String email, String role) {

        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(key)
                .compact();
    }

    public String generateToken(String email, String role, Long userId) {
        return Jwts.builder().subject(email).claim("role", role).claim("userId", userId)
                .issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(key).compact();
    }

    public String extractEmail(String token) {

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public String extractRole(String token) {
        Object role = Jwts.parser().verifyWith(key).build().parseSignedClaims(token)
                .getPayload().get("role");
        return role == null ? "USER" : role.toString();
    }
}
