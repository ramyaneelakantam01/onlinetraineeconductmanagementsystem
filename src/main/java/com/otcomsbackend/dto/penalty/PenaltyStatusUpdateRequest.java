package com.otcomsbackend.dto.penalty;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class PenaltyStatusUpdateRequest {
    @NotNull
    private Long penaltyId;

    // Allowed statuses: PENDING, ISSUED, ACKNOWLEDGED, RESPONDED, IN_PROGRESS,
    // COMPLETED, CLOSED
    @NotNull
    @Pattern(regexp = "PENDING|ISSUED|ACKNOWLEDGED|RESPONDED|IN_PROGRESS|COMPLETED|CLOSED")
    private String status;
}