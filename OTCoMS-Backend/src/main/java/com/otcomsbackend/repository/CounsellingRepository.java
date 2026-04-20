package com.otcomsbackend.repository;

import com.otcomsbackend.entity.Counselling;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CounsellingRepository extends JpaRepository<Counselling, Long> {
    List<Counselling> findByTrainee_TraineeId(Long traineeId);
}