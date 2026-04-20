package com.otcomsbackend.dto.memo;

import java.time.OffsetDateTime;

public record MemoResponse(
        Long memoId,
        String status,
        String subject,
        boolean read,
        OffsetDateTime readTime,
        OffsetDateTime issueDate,
        Long traineeId) {
}