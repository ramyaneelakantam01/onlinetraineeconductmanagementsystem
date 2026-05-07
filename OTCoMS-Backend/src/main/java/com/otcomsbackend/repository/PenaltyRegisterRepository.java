package com.otcomsbackend.repository;

import java.util.List;

import com.otcomsbackend.entity.PenaltyRegister;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PenaltyRegisterRepository extends JpaRepository<PenaltyRegister, Long> {
    Optional<PenaltyRegister> findByInfraction_InfractionId(Long infractionId);

    Optional<PenaltyRegister> findByMemo_MemoId(Long memoId);

    Optional<PenaltyRegister> findByShowCauseNotice_ScId(Long scId);

    Optional<PenaltyRegister> findByCounselling_CounsellingId(Long counsellingId);

    List<PenaltyRegister> findByInfraction_Trainee_CourseProctor_UserId(Long proctorId);

}