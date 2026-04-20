package com.otcomsbackend.dto.penalty;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CounsellingCompleteRequest {
    @NotNull
    private Long counsellingId;

    @Size(max = 4000)
    private String sessionNotes;
}