package com.otcomsbackend.dto.infraction;

import lombok.Builder;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@Builder
public class InfractionResponse {
    private Long infractionId;
    private Long traineeId;
    private String traineeName;
    private Long categoryId;
    private String categoryName;
    private String typeName; // MINOR / MAJOR
    private Long reportedById;
    private String reportedByName;
    private String remarks;
    private String status;
    private OffsetDateTime incidentTime;
    private OffsetDateTime createdTime;
}