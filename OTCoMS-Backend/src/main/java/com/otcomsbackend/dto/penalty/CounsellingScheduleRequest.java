package com.otcomsbackend.dto.penalty;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
public class CounsellingScheduleRequest {
    @NotNull
    private Long counsellingId;

    @NotNull
    private Long conductedById;

    // When scheduled
    private OffsetDateTime sessionDate;
}