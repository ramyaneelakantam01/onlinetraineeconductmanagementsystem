package com.otcomsbackend.controller;

import com.otcomsbackend.dto.penalty.PenaltyResponse;
import com.otcomsbackend.dto.penalty.PenaltyStatusUpdateRequest;
import com.otcomsbackend.dto.penalty.PenaltyStatusUpdateResponse;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.PenaltyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/penalties")
@RequiredArgsConstructor
public class PenaltyController {

    private final PenaltyService penaltyService;

    @PostMapping("/status")
    public ResponseEntity<ApiResponse<PenaltyStatusUpdateResponse>> updateStatus(
            @Valid @RequestBody PenaltyStatusUpdateRequest req,
            @RequestAttribute("authenticatedUserId") Long authenticatedUserId) {

        PenaltyStatusUpdateResponse p = penaltyService.updateStatus(req, authenticatedUserId);
        return ResponseEntity.ok(ApiResponse.ok("Penalty status updated", p));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PenaltyResponse>>> getPenalties(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return ResponseEntity.ok(ApiResponse.ok(
                "Penalties fetched",
                penaltyService.getPenalties(userId)));
    }
}