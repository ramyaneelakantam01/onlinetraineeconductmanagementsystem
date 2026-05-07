package com.otcomsbackend.controller;

import com.otcomsbackend.dto.memo.MemoResponse;
import com.otcomsbackend.dto.penalty.MemoAcknowledgeRequest;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.MemoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trainee/memos")
@RequiredArgsConstructor
public class MemoController {

    private final MemoService memoService;

    @PostMapping("/acknowledge")
    public ResponseEntity<ApiResponse<MemoResponse>> acknowledge(
            @Valid @RequestBody MemoAcknowledgeRequest req) {

        MemoResponse m = memoService.acknowledgeMemo(req);
        return ResponseEntity.ok(ApiResponse.ok("Memo acknowledged", m));
    }

    @GetMapping("/{traineeId}")
    public ResponseEntity<ApiResponse<List<MemoResponse>>> getMemos(
            @PathVariable Long traineeId) {

        List<MemoResponse> memos = memoService.getMemosByTrainee(traineeId);

        return ResponseEntity.ok(ApiResponse.ok("Memos fetched", memos));
    }

    @GetMapping("/memo/{memoId}")
    public ResponseEntity<ApiResponse<MemoResponse>> getMemo(
            @PathVariable Long memoId,
            @RequestParam Long traineeId) {

        MemoResponse memo = memoService.getMemoByIdAndTrainee(memoId, traineeId);
        return ResponseEntity.ok(ApiResponse.ok("Memo fetched", memo));
    }
}