package com.otcomsbackend.controller;

import com.otcomsbackend.dto.infraction.InfractionCategoryRequest;
import com.otcomsbackend.dto.infraction.InfractionCategoryResponse;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.InfractionCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/infraction-categories")
@RequiredArgsConstructor
public class InfractionCategoryController {

    private final InfractionCategoryService service;

    @GetMapping
    public ResponseEntity<ApiResponse<List<InfractionCategoryResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.ok("Categories Fetched", service.listAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InfractionCategoryResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Category Fetched", service.get(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InfractionCategoryResponse>> create(
            @Valid @RequestBody InfractionCategoryRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Category created", service.create(req)));
    }
}