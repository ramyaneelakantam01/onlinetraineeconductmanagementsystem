package com.otcomsbackend.repository;

import com.otcomsbackend.entity.Infraction;
import com.otcomsbackend.entity.InfractionCategory;
import com.otcomsbackend.entity.Trainee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InfractionRepository extends JpaRepository<Infraction, Long> {

    List<Infraction> findByTrainee_TraineeId(Long traineeId);

    List<Infraction> findByReportedBy_UserId(Long userId);

    // Pageable version for reported-by queries
    org.springframework.data.domain.Page<Infraction> findByReportedBy_UserId(Long userId,
            org.springframework.data.domain.Pageable pageable);

    long countByTraineeAndCategory(Trainee trainee, InfractionCategory category);
}