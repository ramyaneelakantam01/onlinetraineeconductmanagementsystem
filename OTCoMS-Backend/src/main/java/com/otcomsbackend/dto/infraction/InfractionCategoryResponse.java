package com.otcomsbackend.dto.infraction;

import lombok.Builder;
import lombok.Data;

import java.time.OffsetDateTime;

@Data
@Builder
public class InfractionCategoryResponse {
    private Long categoryId;
    private String categoryName;
    private String description;
    private Long typeId;
    private String typeName;
    private OffsetDateTime createdTime;
}