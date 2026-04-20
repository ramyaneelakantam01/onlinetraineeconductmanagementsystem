package com.otcomsbackend.dto.infraction;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InfractionCategoryRequest {
    @NotBlank
    private String categoryName;

    private String description;

    @NotNull
    private Long typeId;
}