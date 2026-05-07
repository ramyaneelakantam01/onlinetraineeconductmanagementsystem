package com.otcomsbackend.repository;

import com.otcomsbackend.entity.GovernanceMatrix;
import com.otcomsbackend.entity.InfractionCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GovernanceMatrixRepository extends JpaRepository<GovernanceMatrix, Long> {

    Optional<GovernanceMatrix> findByCategoryAndRepeatedCount(
            InfractionCategory category,
            Integer repeatedCount);
}