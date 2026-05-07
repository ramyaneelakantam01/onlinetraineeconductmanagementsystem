package com.otcomsbackend.dto.memo;

import java.time.OffsetDateTime;

public record ShowCauseResponse(
                Long scId,
                Long traineeId,
                Long issuedById,
                String subject,
                OffsetDateTime issueDate,
                String responseText,
                OffsetDateTime responseDate,
                String status) {
}