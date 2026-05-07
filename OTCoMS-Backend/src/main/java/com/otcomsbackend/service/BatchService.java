package com.otcomsbackend.service;

import com.otcomsbackend.dto.batch.BatchRequest;
import com.otcomsbackend.dto.batch.BatchResponse;
import com.otcomsbackend.entity.Batch;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.mapper.BatchMapper;
import com.otcomsbackend.repository.BatchRepository;
import com.otcomsbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BatchService {

    private final BatchRepository batchRepo;
    private final UserRepository userRepo;

    public BatchResponse createBatch(BatchRequest req) {
        User courseProctor = userRepo.findById(req.getCourseProctorId())
                .orElseThrow(() -> new RuntimeException("Course proctor not found"));

        User classProctor = userRepo.findById(req.getClassProctorId())
                .orElseThrow(() -> new RuntimeException("Class proctor not found"));

        Batch batch = BatchMapper.toEntity(req, courseProctor, classProctor);
        batch = batchRepo.save(batch);

        return BatchMapper.toResponse(batch);
    }

    public BatchResponse updateBatch(Long id, BatchRequest req) {
        Batch batch = batchRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        User courseProctor = userRepo.findById(req.getCourseProctorId())
                .orElseThrow(() -> new RuntimeException("Course proctor not found"));

        User classProctor = userRepo.findById(req.getClassProctorId())
                .orElseThrow(() -> new RuntimeException("Class proctor not found"));

        BatchMapper.updateEntity(batch, req, courseProctor, classProctor);

        batchRepo.save(batch);

        return BatchMapper.toResponse(batch);
    }

    public List<BatchResponse> getAllBatches() {
        return batchRepo.findAll()
                .stream()
                .map(BatchMapper::toResponse)
                .toList();
    }

    // PAGINATION
    public com.otcomsbackend.payload.PaginatedResponse<BatchResponse> getAllBatches(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page), Math.max(1, size), org.springframework.data.domain.Sort.by("batchId").ascending());

        org.springframework.data.domain.Page<Batch> results = batchRepo.findAll(pageable);

        java.util.List<BatchResponse> dtoList = results.getContent().stream().map(BatchMapper::toResponse).toList();

        return new com.otcomsbackend.payload.PaginatedResponse<>(
                results.getNumber(),
                results.getSize(),
                results.getTotalElements(),
                results.getTotalPages(),
                dtoList);
    }

    public BatchResponse getBatch(Long id) {
        Batch batch = batchRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Batch not found"));
        return BatchMapper.toResponse(batch);
    }

    public void deleteBatch(Long id) {
        if (!batchRepo.existsById(id))
            throw new RuntimeException("Batch not found");

        batchRepo.deleteById(id);
    }
}