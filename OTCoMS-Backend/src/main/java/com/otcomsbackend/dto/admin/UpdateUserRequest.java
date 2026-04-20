package com.otcomsbackend.dto.admin;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateUserRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be a 10-digit number")
    private String phone;

    @NotBlank(message = "Status is required")
    private String status; // ACTIVE / INACTIVE / SUSPENDED

    private Set<String> roleNames; // Multi-role support
}