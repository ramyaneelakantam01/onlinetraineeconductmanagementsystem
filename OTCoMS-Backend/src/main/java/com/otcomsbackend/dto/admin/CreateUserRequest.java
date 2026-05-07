package com.otcomsbackend.dto.admin;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateUserRequest {

    @NotBlank(message = "name is required")
    private String name;

    @Email(message = "invalid email")
    @NotBlank(message = "email is required")
    private String email;

    private String phone;

    @NotBlank(message = "password is required")
    private String password;

    @NotEmpty(message = "At least one role is required")
    private List<String> roleNames; // <-- MULTIPLE ROLES HERE
}