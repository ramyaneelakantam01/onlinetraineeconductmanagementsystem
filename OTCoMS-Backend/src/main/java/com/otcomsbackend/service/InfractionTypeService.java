package com.otcomsbackend.service;

import com.otcomsbackend.entity.InfractionType;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.InfractionTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InfractionTypeService {

    private final InfractionTypeRepository repo;

    public List<InfractionType> getAll() {
        return repo.findAll();
    }

    public InfractionType getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Infraction type not found"));
    }

    public InfractionType create(InfractionType t) {
        return repo.save(t);
    }
}