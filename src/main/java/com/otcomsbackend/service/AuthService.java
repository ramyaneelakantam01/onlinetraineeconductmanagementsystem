package com.otcomsbackend.service;

import com.otcomsbackend.dto.auth.LoginRequest;
import com.otcomsbackend.entity.LoginLog;
import com.otcomsbackend.entity.Role;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.exception.InvalidCredentialsException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.exception.BadRequestException;
import com.otcomsbackend.payload.AuthResponse;
import com.otcomsbackend.repository.LoginLogRepository;
import com.otcomsbackend.repository.UserRepository;
import com.otcomsbackend.security.JwtUtil;
import com.otcomsbackend.util.CookieUtil;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;
    private final LoginLogRepository loginLogRepo;

    // ---------------------- LOGIN -------------------------
    public AuthResponse login(LoginRequest req, String ip, HttpServletResponse response) {

        User u = userRepo.findByEmail(req.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new NotFoundException("User not found with email: " + req.getEmail()));

        if (!encoder.matches(req.getPassword(), u.getPasswordHash())) {
            log.warn("Invalid login attempt for email={}", req.getEmail());
            throw new InvalidCredentialsException();
        }

        // ---------- CHECK IF ALREADY LOGGED IN ----------
        loginLogRepo.findTopByUserAndActiveOrderByLoginTimeDesc(u, true)
                .ifPresent(activeLog -> {
                    throw new BadRequestException("You are already logged in from another session.");
                });

        // ---------- CREATE LOGIN LOG ----------
        LoginLog logEntry = LoginLog.builder()
                .user(u)
                .ipAddress(ip)
                .active(true)
                .build();
        loginLogRepo.save(logEntry);

        log.info("Login logged: userId={}, logId={}", u.getUserId(), logEntry.getId());

        // ---------- GENERATE JWT ----------
        Set<String> roles = u.getRoles().stream()
                .map(Role::getRoleName)
                .collect(Collectors.toSet());

        String token = jwtUtil.generateToken(u.getUserId(), u.getEmail(), roles);

        Cookie cookie = CookieUtil.createHttpOnlyCookie(
                "OTC_JWT",
                token,
                (int) (jwtUtil.getExpirationMs() / 1000));
        response.addCookie(cookie);

        return new AuthResponse(
                u.getUserId(),
                u.getEmail(),
                roles,
                token);
    }

    // ---------------------- LOGOUT -------------------------
    public void logout(HttpServletResponse response) {

        // clear cookie
        Cookie cookie = CookieUtil.clearCookie("OTC_JWT");
        response.addCookie(cookie);

        // find authenticated user
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth != null && auth.getPrincipal() instanceof org.springframework.security.core.userdetails.User) {

            String email = ((org.springframework.security.core.userdetails.User) auth.getPrincipal()).getUsername();

            userRepo.findByEmail(email).ifPresent(u -> {
                loginLogRepo.findTopByUserAndActiveOrderByLoginTimeDesc(u, true)
                        .ifPresent(ll -> {
                            ll.setLogoutTime(OffsetDateTime.now());
                            ll.setActive(false);
                            loginLogRepo.save(ll);

                            log.info("Logout logged: userId={}, logId={}", u.getUserId(), ll.getId());
                        });
            });

        } else {
            log.debug("No authenticated principal found while logging out.");
        }
    }
}