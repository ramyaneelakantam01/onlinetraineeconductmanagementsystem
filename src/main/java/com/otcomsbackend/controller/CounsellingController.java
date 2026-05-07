package com.otcomsbackend.controller;

import com.otcomsbackend.dto.memo.CounsellingResponse;
import com.otcomsbackend.dto.penalty.CounsellingCompleteRequest;
import com.otcomsbackend.dto.penalty.CounsellingScheduleRequest;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.CounsellingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/course-proctor/counselling")
@RequiredArgsConstructor
public class CounsellingController {

    private final CounsellingService counsellingService;

    @PostMapping("/schedule")
    public ResponseEntity<ApiResponse<CounsellingResponse>> schedule(
            @Valid @RequestBody CounsellingScheduleRequest req,
            @RequestAttribute("authenticatedUserId") Long authenticatedUserId) {

        CounsellingResponse c = counsellingService.schedule(req, authenticatedUserId);
        return ResponseEntity.ok(ApiResponse.ok("Counselling scheduled", c));
    }

    @PostMapping("/complete")
    public ResponseEntity<ApiResponse<CounsellingResponse>> complete(
            @Valid @RequestBody CounsellingCompleteRequest req,
            @RequestAttribute("authenticatedUserId") Long authenticatedUserId) {

        CounsellingResponse c = counsellingService.complete(req, authenticatedUserId);
        return ResponseEntity.ok(ApiResponse.ok("Counselling completed", c));
    }
}