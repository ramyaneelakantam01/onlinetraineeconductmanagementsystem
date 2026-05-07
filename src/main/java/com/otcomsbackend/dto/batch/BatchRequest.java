package com.otcomsbackend.dto.batch;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BatchRequest {

    @NotBlank
    private String batchName;

    private String course;

    @NotNull
    private Long courseProctorId; // user_id

    private Long classProctorId; // user_id

    private LocalDate startDate;
    private LocalDate endDate;
}