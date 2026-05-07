package com.otcomsbackend.dto.batch;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Data
@Builder
public class BatchResponse {
    private Long batchId;
    private String batchName;
    private String course;

    private Long courseProctorId;
    private String courseProctorName;

    private Long classProctorId;
    private String classProctorName;

    private LocalDate startDate;
    private LocalDate endDate;

    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}