package com.otcomsbackend.dto.admin;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
public class CreateTraineeRequest {
    @NotBlank
    private String name;
    @Email
    @NotBlank
    private String email;
    private String phone;
    @NotNull
    private Long batchId;
    @NotNull
    private Long courseProctorId;
    @NotNull
    private Long classProctorId;
}