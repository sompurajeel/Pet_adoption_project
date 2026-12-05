package com.petcare.adoptionservice.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Configuration
public class ApiSecurityConfig {
    @Bean SecurityFilterChain apiSecurity(HttpSecurity http, JwtFilter jwt) throws Exception {
        return http.csrf(AbstractHttpConfigurer::disable).sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/adoption-requests/**", "/api/v1/adoption-requests/**").hasAnyRole("USER", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/adoption-requests/adopter/**", "/api/v1/adoption-requests/adopter/**").hasAnyRole("USER", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/adoption-requests/*/cancel", "/api/v1/adoption-requests/*/cancel").hasAnyRole("USER", "ADMIN")
                .requestMatchers("/api/adoption-requests/**", "/api/v1/adoption-requests/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .exceptionHandling(e -> e.authenticationEntryPoint((q, r, x) -> r.sendError(401, "Unauthorized"))
                .accessDeniedHandler((q, r, x) -> r.sendError(403, "Forbidden")))
            .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class).build();
    }
    @Bean JwtFilter jwtFilter(@Value("${app.jwt.secret:PetCarePlatformSecretKeyForJWT2026Secure}") String secret) { return new JwtFilter(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8))); }
    static class JwtFilter extends OncePerRequestFilter {
        private final SecretKey key; JwtFilter(SecretKey key) { this.key = key; }
        @Override protected void doFilterInternal(HttpServletRequest q, HttpServletResponse r, FilterChain c) throws ServletException, IOException {
            String h = q.getHeader("Authorization");
            if (h != null && h.startsWith("Bearer ")) try {
                var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(h.substring(7)).getPayload();
                String role = String.valueOf(claims.getOrDefault("role", "USER"));
                var auth = new UsernamePasswordAuthenticationToken(claims.getSubject(), null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
                auth.setDetails(claims.get("userId"));
                org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (RuntimeException ex) { org.springframework.security.core.context.SecurityContextHolder.clearContext(); r.sendError(401, "Invalid bearer token"); return; }
            c.doFilter(q, r);
        }
    }
}
