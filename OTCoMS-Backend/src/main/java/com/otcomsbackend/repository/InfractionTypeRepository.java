package com.otcomsbackend.repository;

import com.otcomsbackend.entity.InfractionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InfractionTypeRepository extends JpaRepository<InfractionType, Long> {
    Optional<InfractionType> findByTypeNameIgnoreCase(String typeName);
}