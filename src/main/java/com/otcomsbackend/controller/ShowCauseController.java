package com.otcomsbackend.controller;

import com.otcomsbackend.dto.memo.ShowCauseResponse;
import com.otcomsbackend.dto.penalty.ShowCauseResponseRequest;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.ShowCauseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trainee/showcause")
@RequiredArgsConstructor
public class ShowCauseController {

    private final ShowCauseService showCauseService;

    @PostMapping("/respond")
    public ResponseEntity<ApiResponse<ShowCauseResponse>> respond(
            @Valid @RequestBody ShowCauseResponseRequest req) {

        ShowCauseResponse sc = showCauseService.respond(req);
        return ResponseEntity.ok(ApiResponse.ok("Show cause responded", sc));
    }

    @GetMapping("/{traineeId}")
    public ResponseEntity<ApiResponse<List<ShowCauseResponse>>> getShowCauseByTrainee(
            @PathVariable Long traineeId) {

        return ResponseEntity.ok(
                ApiResponse.ok("Show cause notices fetched",
                        showCauseService.getShowCauseByTrainee(traineeId)));
    }

    @GetMapping("/showcause/{scId}")
    public ResponseEntity<ApiResponse<ShowCauseResponse>> getShowCause(
            @PathVariable Long scId,
            @RequestParam Long traineeId) {

        ShowCauseResponse sc = showCauseService.getShowCauseByIdAndTrainee(scId, traineeId);
        return ResponseEntity.ok(ApiResponse.ok("Show cause fetched", sc));
    }
}