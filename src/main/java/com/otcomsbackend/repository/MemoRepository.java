package com.otcomsbackend.repository;

import com.otcomsbackend.entity.Memo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MemoRepository extends JpaRepository<Memo, Long> {
    List<Memo> findByTrainee_TraineeId(Long traineeId);

    // Find memos for trainee excluding memos with the given status (e.g.,
    // ACKNOWLEDGED)
    List<Memo> findByTrainee_TraineeIdAndStatusNot(Long traineeId, String status);
}