package com.otcomsbackend.dto.admin;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UpdateTraineeRequest {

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

    @NotBlank
    private String status; // ACTIVE / INACTIVE
}