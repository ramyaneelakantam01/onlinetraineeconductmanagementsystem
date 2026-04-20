package com.otcomsbackend.dto.penalty;

import java.time.OffsetDateTime;

import com.otcomsbackend.dto.memo.MemoResponse;
import com.otcomsbackend.dto.memo.ShowCauseResponse;
import com.otcomsbackend.dto.memo.CounsellingResponse;

public record PenaltyResponse(
                Long penaltyId,
                String penaltyType,
                String status,
                String remarks,
                OffsetDateTime createdTime,
                OffsetDateTime closedTime,

                // Trainee
                Long traineeId,
                String traineeName,
                String traineeEmail,
                String traineePhone,

                // Infraction
                Long infractionId,
                String infractionRemarks,
                String categoryName,
                String typeName,
                OffsetDateTime incidentTime,
                OffsetDateTime infractionCreated,

                // Linked Documents
                MemoResponse memo,
                ShowCauseResponse showCause,
                CounsellingResponse counselling) {
}