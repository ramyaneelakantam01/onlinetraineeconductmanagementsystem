package com.otcomsbackend.dto.infraction;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InfractionCreateRequest {
    @NotNull
    private Long traineeId;

    @NotNull
    private Long categoryId;

    // optional: when incident happened (ISO)
    private String incidentTime; // ISO string, service will parse if provided

    @NotBlank
    private String remarks;
}