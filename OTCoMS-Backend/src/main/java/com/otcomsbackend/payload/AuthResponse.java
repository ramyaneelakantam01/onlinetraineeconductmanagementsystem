package com.otcomsbackend.payload;

import java.util.Set;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private Long userId;
    private String email;
    private Set<String> roles;
    private String token; // optional: token mirrored for debugging (omit in production)
}