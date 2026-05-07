package com.otcomsbackend.dto.penalty;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MemoAcknowledgeRequest {
    @NotNull
    private Long memoId;
}
