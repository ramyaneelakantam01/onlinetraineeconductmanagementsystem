package com.otcomsbackend.dto.penalty;

import java.time.OffsetDateTime;

public record PenaltyStatusUpdateResponse(
        Long penaltyId,
        Long infractionId,
        String penaltyType,
        String status,
        OffsetDateTime createdTime,
        OffsetDateTime closedTime) {
}