package com.petcare.user_service.config;

import com.petcare.user_service.security.JwtAuthenticationFilter;                                                                                                                                                                        

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/users/register",
                    "/api/users/login",
                    "/api/v1/users/register",
                    "/api/v1/users/login"
                ).permitAll()
                .requestMatchers("/api/users/admin-ids", "/api/v1/users/admin-ids").authenticated()
                .requestMatchers("/api/users", "/api/v1/users", "/api/users/*/status", "/api/v1/users/*/status").hasRole("ADMIN")
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/users/*", "/api/v1/users/*").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/users/*", "/api/v1/users/*").authenticated()
                .anyRequest().authenticated()
            )

            .exceptionHandling(exception -> exception
                .authenticationEntryPoint((request, response, authException) -> {
                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Unauthorized"
                    );
                })
                .accessDeniedHandler((request, response, denied) ->
                    response.sendError(HttpServletResponse.SC_FORBIDDEN, "Forbidden"))
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
