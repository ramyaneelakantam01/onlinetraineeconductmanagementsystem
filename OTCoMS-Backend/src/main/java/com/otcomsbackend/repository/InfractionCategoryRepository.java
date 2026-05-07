package com.otcomsbackend.repository;

import com.otcomsbackend.entity.InfractionCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InfractionCategoryRepository extends JpaRepository<InfractionCategory, Long> {
    Optional<InfractionCategory> findByCategoryNameIgnoreCase(String name);

    List<InfractionCategory> findByType_TypeNameIgnoreCase(String typeName);
}