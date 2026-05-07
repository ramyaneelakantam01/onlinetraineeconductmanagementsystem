package com.otcomsbackend.repository;

import com.otcomsbackend.entity.ShowCauseNotice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShowCauseNoticeRepository extends JpaRepository<ShowCauseNotice, Long> {
    List<ShowCauseNotice> findByTrainee_TraineeId(Long traineeId);

    // Find show-cause notices for trainee excluding a particular status (e.g.,
    // RESPONDED)
    List<ShowCauseNotice> findByTrainee_TraineeIdAndStatusNot(Long traineeId, String status);
}