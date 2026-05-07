package com.otcomsbackend.controller;

import com.otcomsbackend.dto.admin.*;
import com.otcomsbackend.dto.batch.BatchRequest;
import com.otcomsbackend.dto.batch.BatchResponse;
import com.otcomsbackend.dto.user.UserRoleResponse;
import com.otcomsbackend.entity.*;
import com.otcomsbackend.payload.ApiResponse;
import com.otcomsbackend.service.*;
import com.otcomsbackend.util.IpUtil;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final TraineeService traineeService;
    private final GovernanceMatrixService governanceMatrixService;

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<User>> createUser(
            @Valid @RequestBody CreateUserRequest req,
            @RequestAttribute("authenticatedUserId") Long adminId,
            HttpServletRequest request) {

        String ip = IpUtil.getClientIp(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("User created", userService.createUser(req, adminId, ip)));
    }

    @GetMapping("/me")
    public ApiResponse<User> getLoggedInUser(
            @RequestAttribute("authenticatedUserId") Long userId) {

        User user = userService.getUser(userId);

        return ApiResponse.ok("Authenticated user", user);
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest req,
            @RequestAttribute("authenticatedUserId") Long adminId,
            HttpServletRequest request) {

        String ip = IpUtil.getClientIp(request);

        return ResponseEntity.ok(ApiResponse.ok("User updated",
                userService.updateUser(id, req, adminId, ip)));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long id,
            @RequestAttribute("authenticatedUserId") Long adminId,
            HttpServletRequest request) {

        String ip = IpUtil.getClientIp(request);

        userService.deleteUser(id, adminId, ip);
        return ResponseEntity.ok(ApiResponse.ok("User deleted", null));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<User>> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("User fetched", userService.getUser(id)));
    }

    @GetMapping("/users/all")
    public ResponseEntity<ApiResponse<List<User>>> listUsers() {
        return ResponseEntity.ok(ApiResponse.ok("Users fetched", userService.getAllUsers()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<User>>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(ApiResponse.ok("Users fetched", userService.getAllUsers(page, size)));
    }

    // GOVERNANCE MATRIX (ADMIN)
    @GetMapping("/governance-matrix")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<com.otcomsbackend.dto.admin.GovernanceMatrixResponse>>> listMatrix(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        return ResponseEntity
                .ok(ApiResponse.ok("Governance matrix fetched", governanceMatrixService.getAll(page, size)));
    }

    @GetMapping("/governance-matrix/{id}")
    public ResponseEntity<ApiResponse<com.otcomsbackend.dto.admin.GovernanceMatrixResponse>> getMatrix(
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Entry fetched", governanceMatrixService.get(id)));
    }

    @PostMapping("/governance-matrix")
    public ResponseEntity<ApiResponse<com.otcomsbackend.dto.admin.GovernanceMatrixResponse>> createMatrix(
            @jakarta.validation.Valid @RequestBody com.otcomsbackend.dto.admin.GovernanceMatrixRequest req) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(ApiResponse.ok("Entry created", governanceMatrixService.create(req)));
    }

    @PutMapping("/governance-matrix/{id}")
    public ResponseEntity<ApiResponse<com.otcomsbackend.dto.admin.GovernanceMatrixResponse>> updateMatrix(
            @PathVariable Long id,
            @jakarta.validation.Valid @RequestBody com.otcomsbackend.dto.admin.GovernanceMatrixRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Entry updated", governanceMatrixService.update(id, req)));
    }

    @DeleteMapping("/governance-matrix/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMatrix(@PathVariable Long id) {
        governanceMatrixService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Entry deleted", null));
    }

    // GET ONLY COURSE PROCTORS
    @GetMapping("/users/course-proctors")
    public ResponseEntity<ApiResponse<List<UserRoleResponse>>> getCourseProctors() {
        return ResponseEntity.ok(ApiResponse.ok(
                "Course proctors fetched",
                userService.getCourseProctors()));
    }

    // GET ONLY CLASS PROCTORS
    @GetMapping("/users/class-proctors")
    public ResponseEntity<ApiResponse<List<UserRoleResponse>>> getClassProctors() {
        return ResponseEntity.ok(ApiResponse.ok(
                "Class proctors fetched",
                userService.getClassProctors()));
    }

    @GetMapping("/trainees/all")
    public ResponseEntity<ApiResponse<List<TraineeResponse>>> getAllTrainees() {
        return ResponseEntity.ok(ApiResponse.ok("Trainees fetched", traineeService.getAllTrainees()));
    }

    // GET ALL TRAINEES
    @GetMapping("/trainees")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<com.otcomsbackend.dto.admin.TraineeResponse>>> getAllTrainees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(ApiResponse.ok("Trainees fetched", traineeService.getAllTrainees(page, size)));
    }

    // GET ONE TRAINEE
    @GetMapping("/trainees/{id}")
    public ResponseEntity<ApiResponse<TraineeResponse>> getTrainee(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Trainee fetched", traineeService.getTrainee(id)));
    }

    // CREATE TRAINEE
    @PostMapping("/trainees")
    public ResponseEntity<ApiResponse<TraineeResponse>> createTrainee(
            @Valid @RequestBody CreateTraineeRequest req) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Trainee created", traineeService.createTrainee(req)));
    }

    // UPDATE TRAINEE
    @PutMapping("/trainees/{id}")
    public ResponseEntity<ApiResponse<TraineeResponse>> updateTrainee(
            @PathVariable Long id,
            @RequestBody UpdateTraineeRequest req) {

        return ResponseEntity.ok(
                ApiResponse.ok("Trainee updated", traineeService.updateTrainee(id, req)));
    }

    // SOFT DELETE
    @DeleteMapping("/trainees/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTrainee(@PathVariable Long id) {

        traineeService.disableTrainee(id);

        return ResponseEntity.ok(ApiResponse.ok("Trainee disabled", null));
    }

    private final BatchService batchService;

    @PostMapping("/batches")
    public ResponseEntity<ApiResponse<BatchResponse>> create(@Valid @RequestBody BatchRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Batch created", batchService.createBatch(req)));
    }

    @PutMapping("batches/{id}")
    public ResponseEntity<ApiResponse<BatchResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody BatchRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Batch updated", batchService.updateBatch(id, req)));
    }

    @GetMapping("/batches/all")
    public ResponseEntity<ApiResponse<List<BatchResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.ok("Batches fetched", batchService.getAllBatches()));
    }

    @GetMapping("/batches")
    public ResponseEntity<ApiResponse<com.otcomsbackend.payload.PaginatedResponse<com.otcomsbackend.dto.batch.BatchResponse>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(ApiResponse.ok("Batches fetched", batchService.getAllBatches(page, size)));
    }

    @GetMapping("batches/{id}")
    public ResponseEntity<ApiResponse<BatchResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Batch fetched", batchService.getBatch(id)));
    }

    @DeleteMapping("batches/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        batchService.deleteBatch(id);
        return ResponseEntity.ok(ApiResponse.ok("Batch deleted", null));
    }
}