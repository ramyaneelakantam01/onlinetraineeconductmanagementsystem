package com.otcomsbackend.controller;

import com.otcomsbackend.entity.InfractionType;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.InfractionTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/infraction-types")
@RequiredArgsConstructor
public class InfractionTypeController {

    private final InfractionTypeService service;

    @GetMapping
    public ResponseEntity<ApiResponse<List<InfractionType>>> list() {
        return ResponseEntity.ok(ApiResponse.ok("Types fetched", service.getAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InfractionType>> create(@RequestBody InfractionType t) {
        return ResponseEntity.ok(ApiResponse.ok("Type created", service.create(t)));
    }
}