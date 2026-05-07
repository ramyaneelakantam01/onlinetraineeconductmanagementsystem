package com.otcomsbackend.controller;

import com.otcomsbackend.dto.auth.LoginRequest;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.payload.AuthResponse;
import com.otcomsbackend.service.AuthService;
import com.otcomsbackend.util.IpUtil;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest req,
            HttpServletRequest request, HttpServletResponse response) {
        String ip = IpUtil.getClientIp(request);
        AuthResponse auth = authService.login(req, ip, response);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", auth));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletResponse response) {
        authService.logout(response);
        return ResponseEntity.ok(ApiResponse.ok("Logged out", null));
    }
}