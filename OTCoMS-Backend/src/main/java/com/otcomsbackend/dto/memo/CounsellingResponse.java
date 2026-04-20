package com.otcomsbackend.dto.memo;

import java.time.OffsetDateTime;

public record CounsellingResponse(
                Long counsellingId,
                Long traineeId,
                Long conductedById,
                String conductedByName,
                String sessionNotes,
                OffsetDateTime sessionDate,
                String status) {
}