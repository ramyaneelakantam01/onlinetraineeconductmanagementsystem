package com.otcomsbackend.dto.penalty;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ShowCauseResponseRequest {
    @NotNull
    private Long scId;

    @NotNull
    @Size(min = 1, max = 2000)
    private String responseText;
}