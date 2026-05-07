package com.otcomsbackend.repository;

import com.otcomsbackend.entity.Trainee;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TraineeRepository extends JpaRepository<Trainee, Long> {
    boolean existsByEmail(String email);

    Optional<Trainee> findById(Long traineeId);

    @org.springframework.data.jpa.repository.Query("SELECT t FROM Trainee t WHERE t.status = :status")
    java.util.List<Trainee> findAllByStatus(@org.springframework.data.repository.query.Param("status") String status);

    // Pageable version for pagination
    @org.springframework.data.jpa.repository.Query("SELECT t FROM Trainee t WHERE t.status = :status")
    org.springframework.data.domain.Page<Trainee> findAllByStatus(
            @org.springframework.data.repository.query.Param("status") String status,
            org.springframework.data.domain.Pageable pageable);
}