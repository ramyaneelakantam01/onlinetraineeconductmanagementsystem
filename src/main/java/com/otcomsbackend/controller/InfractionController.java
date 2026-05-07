package com.otcomsbackend.controller;

import com.otcomsbackend.dto.infraction.InfractionCreateRequest;
import com.otcomsbackend.dto.infraction.InfractionResponse;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.InfractionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/infractions")
@RequiredArgsConstructor
public class InfractionController {

    private final InfractionService service;

    @PostMapping
    public ResponseEntity<ApiResponse<InfractionResponse>> create(
            @Valid @RequestBody InfractionCreateRequest req,
            @RequestAttribute("authenticatedUserId") Long authenticatedUserId) {

        InfractionResponse resp = service.createInfraction(req, authenticatedUserId);
        return ResponseEntity.ok(ApiResponse.ok("Infraction created", resp));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InfractionResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Infraction", service.getById(id)));
    }

    @GetMapping("/trainee/{traineeId}")
    public ResponseEntity<ApiResponse<List<InfractionResponse>>> listForTrainee(@PathVariable Long traineeId) {
        return ResponseEntity.ok(ApiResponse.ok("Infractions", service.listForTrainee(traineeId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<InfractionResponse>>> listAll() {
        return ResponseEntity.ok(ApiResponse.ok("All infractions", service.listAll()));
    }

    @GetMapping("/reported-by/me")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<InfractionResponse>>> myReportedInfractions(
            @RequestAttribute("authenticatedUserId") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                ApiResponse.ok("Infractions reported by you", service.listReportedBy(userId, page, size)));
    }

    @GetMapping("/reported-by/{userId}")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<InfractionResponse>>> getReportedBy(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                ApiResponse.ok("Infractions reported by user", service.listReportedBy(userId, page, size)));
    }

}