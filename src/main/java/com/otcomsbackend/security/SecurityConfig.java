package com.otcomsbackend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtUtil jwtUtil;
    private final UserDetailsServiceImpl userDetailsService;
    private final JwtAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    // ============================
    // CORS CONFIG FOR FRONTEND
    // ============================
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowCredentials(true);
        config.setAllowedOrigins(List.of("http://localhost:5173")); // YOUR FRONTEND
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*")); // allow Authorization, Content-Type, etc.

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        JwtFilter jwtFilter = new JwtFilter(jwtUtil, userDetailsService);

        http
                .csrf(csrf -> csrf.disable())

                // Enable proper CORS
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // stateless
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // handle unauthorized / forbidden
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))

                // authorization rules - precise mapping per API
                .authorizeHttpRequests(auth -> auth
                        // Authentication endpoints - public
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/logout").permitAll()

                        // Public endpoints for trainees (acknowledge and show-cause lookup)
                        .requestMatchers(HttpMethod.POST, "/api/trainee/memos/acknowledge").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/trainee/memos/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/trainee/showcause/respond").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/trainee/showcause/**").permitAll()

                        // Email service - public
                        .requestMatchers(HttpMethod.GET, "/api/email/send").permitAll()

                        // User role lists
                        .requestMatchers(HttpMethod.GET, "/api/admin/users/course-proctors")
                        .hasAnyRole("ADMIN", "COURSE_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/admin/users/class-proctors").hasRole("ADMIN")

                        // Admin user management
                        .requestMatchers(HttpMethod.POST, "/api/admin/users").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/admin/me").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/admin/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/admin/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/admin/users/**").hasRole("ADMIN")

                        // Governance matrix - admin only
                        .requestMatchers(HttpMethod.GET, "/api/admin/governance-matrix/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/admin/governance-matrix").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/admin/governance-matrix/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/admin/governance-matrix/**").hasRole("ADMIN")

                        // Trainee endpoints
                        .requestMatchers(HttpMethod.GET, "/api/admin/trainees/all").hasAnyRole("ADMIN", "CLASS_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/admin/trainees/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/admin/trainees").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/admin/trainees/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/admin/trainees/**").hasRole("ADMIN")

                        // Batches (admin only)
                        .requestMatchers(HttpMethod.POST, "/api/admin/batches/all").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/admin/batches/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/admin/batches/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/admin/batches/**").hasRole("ADMIN")

                        // Course-proctor counselling actions
                        .requestMatchers(HttpMethod.POST, "/api/course-proctor/counselling/schedule")
                        .hasRole("COURSE_PROCTOR")
                        .requestMatchers(HttpMethod.POST, "/api/course-proctor/counselling/complete")
                        .hasRole("COURSE_PROCTOR")

                        // Infraction categories & types
                        .requestMatchers(HttpMethod.GET, "/api/infraction-categories")
                        .hasAnyRole("ADMIN", "CLASS_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/infraction-categories/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/infraction-categories").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/infraction-types/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/infraction-types").hasRole("ADMIN")

                        // Infractions
                        .requestMatchers(HttpMethod.POST, "/api/infractions").hasRole("CLASS_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/infractions/reported-by/me").hasRole("CLASS_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/infractions/reported-by/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/infractions/trainee/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/infractions/**").authenticated()

                        // Penalties
                        .requestMatchers(HttpMethod.POST, "/api/penalties/status").hasRole("COURSE_PROCTOR")
                        .requestMatchers(HttpMethod.GET, "/api/penalties/**").hasAnyRole("ADMIN", "COURSE_PROCTOR")

                        // Default: require authentication
                        .anyRequest().authenticated())

                // JWT filter before username/password auth filter
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}