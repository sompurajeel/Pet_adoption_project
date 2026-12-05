package com.petadoption.shelter.config;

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
                .requestMatchers(HttpMethod.GET, "/shelters/**", "/api/v1/shelters/**", "/help-requests", "/api/v1/help-requests").permitAll()
                .requestMatchers(HttpMethod.POST, "/help-requests", "/api/v1/help-requests").hasAnyRole("USER", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/shelters/**", "/api/v1/shelters/**").hasRole("ADMIN")
                .requestMatchers("/shelters/*/approve", "/shelters/*/reject", "/api/v1/shelters/*/approve", "/api/v1/shelters/*/reject",
                    "/help-requests/admin", "/api/v1/help-requests/admin", "/help-requests/*/approve", "/help-requests/*/reject",
                    "/api/v1/help-requests/*/approve", "/api/v1/help-requests/*/reject",
                    "/help-requests/*", "/api/v1/help-requests/*").hasRole("ADMIN")
                .requestMatchers("/shelters/**", "/api/v1/shelters/**").hasRole("ADMIN")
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
                var auth = new UsernamePasswordAuthenticationToken(claims.getSubject(), null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + String.valueOf(claims.getOrDefault("role", "USER")))));
                auth.setDetails(claims.get("userId"));
                org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (RuntimeException ex) { org.springframework.security.core.context.SecurityContextHolder.clearContext(); r.sendError(401, "Invalid bearer token"); return; }
            c.doFilter(q, r);
        }
    }
}
