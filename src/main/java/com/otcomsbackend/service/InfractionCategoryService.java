package com.otcomsbackend.service;

import com.otcomsbackend.dto.infraction.InfractionCategoryRequest;
import com.otcomsbackend.dto.infraction.InfractionCategoryResponse;
import com.otcomsbackend.entity.InfractionCategory;
import com.otcomsbackend.entity.InfractionType;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.InfractionCategoryRepository;
import com.otcomsbackend.repository.InfractionTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InfractionCategoryService {

    private final InfractionCategoryRepository repo;
    private final InfractionTypeRepository typeRepo;

    public List<InfractionCategoryResponse> listAll() {
        return repo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public InfractionCategoryResponse get(Long id) {
        return toResponse(repo.findById(id).orElseThrow(() -> new NotFoundException("Category not found")));
    }

    @Transactional
    public InfractionCategoryResponse create(InfractionCategoryRequest req) {
        InfractionType t = typeRepo.findById(req.getTypeId())
                .orElseThrow(() -> new NotFoundException("Infraction type not found"));
        InfractionCategory c = InfractionCategory.builder()
                .categoryName(req.getCategoryName())
                .description(req.getDescription())
                .type(t)
                .build();
        InfractionCategory saved = repo.save(c);
        return toResponse(saved);
    }

    private InfractionCategoryResponse toResponse(InfractionCategory c) {
        return InfractionCategoryResponse.builder()
                .categoryId(c.getCategoryId())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .typeId(c.getType().getTypeId())
                .typeName(c.getType().getTypeName())
                .createdTime(c.getCreatedTime())
                .build();
    }
}