package com.otcomsbackend.service;

import com.otcomsbackend.dto.admin.CreateTraineeRequest;
import com.otcomsbackend.dto.admin.UpdateTraineeRequest;
import com.otcomsbackend.dto.admin.TraineeResponse;
import com.otcomsbackend.entity.Batch;
import com.otcomsbackend.entity.Trainee;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.BatchRepository;
import com.otcomsbackend.repository.TraineeRepository;
import com.otcomsbackend.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TraineeService {

    private final TraineeRepository traineeRepo;
    private final UserRepository userRepo;
    private final BatchRepository batchRepo;

    // FORMATTER
    private final DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    // ---------------------------- MAPPER ----------------------------

    private TraineeResponse mapToDto(Trainee t) {

        return TraineeResponse.builder()
                .traineeId(t.getTraineeId())
                .name(t.getName())
                .email(t.getEmail())
                .phone(t.getPhone())
                .status(t.getStatus())

                .batchId(t.getBatch().getBatchId())
                .batchName(t.getBatch().getBatchName())

                .courseProctorId(t.getCourseProctor().getUserId())
                .courseProctorName(t.getCourseProctor().getName())

                .classProctorId(t.getClassProctor().getUserId())
                .classProctorName(t.getClassProctor().getName())

                .createdTime(t.getCreatedTime() != null ? t.getCreatedTime().format(dtf) : null)
                .build();
    }

    // ---------------------------- CREATE ----------------------------

    public TraineeResponse createTrainee(CreateTraineeRequest req) {

        if (traineeRepo.existsByEmail(req.getEmail()))
            throw new RuntimeException("Trainee email already used");

        User cp = userRepo.findById(req.getCourseProctorId())
                .orElseThrow(() -> new NotFoundException("Course proctor not found"));

        User cls = userRepo.findById(req.getClassProctorId())
                .orElseThrow(() -> new NotFoundException("Class proctor not found"));

        Batch batch = batchRepo.findById(req.getBatchId())
                .orElseThrow(() -> new NotFoundException("Batch not found"));

        Trainee t = Trainee.builder()
                .name(req.getName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .batch(batch)
                .courseProctor(cp)
                .classProctor(cls)
                .status("ACTIVE")
                .build();

        Trainee saved = traineeRepo.save(t);

        return mapToDto(saved);
    }

    // ---------------------------- GET ALL ----------------------------

    public List<TraineeResponse> getAllTrainees() {
        return traineeRepo.findAllByStatus("ACTIVE")
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    // PAGINATION
    public com.otcomsbackend.payload.PaginatedResponse<TraineeResponse> getAllTrainees(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page), Math.max(1, size), org.springframework.data.domain.Sort.by("traineeId").ascending());

        org.springframework.data.domain.Page<Trainee> results = traineeRepo.findAllByStatus("ACTIVE", pageable);

        java.util.List<TraineeResponse> dtoList = results.getContent().stream().map(this::mapToDto).toList();

        return new com.otcomsbackend.payload.PaginatedResponse<>(
                results.getNumber(),
                results.getSize(),
                results.getTotalElements(),
                results.getTotalPages(),
                dtoList);
    }

    // ---------------------------- GET ONE ----------------------------

    public TraineeResponse getTrainee(Long id) {

        Trainee t = traineeRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Trainee not found"));

        return mapToDto(t);
    }

    // ---------------------------- UPDATE ----------------------------

    public TraineeResponse updateTrainee(Long id, UpdateTraineeRequest req) {

        Trainee t = traineeRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Trainee not found"));

        if (req.getName() != null)
            t.setName(req.getName());
        if (req.getPhone() != null)
            t.setPhone(req.getPhone());
        if (req.getStatus() != null)
            t.setStatus(req.getStatus());

        if (req.getBatchId() != null) {
            Batch batch = batchRepo.findById(req.getBatchId())
                    .orElseThrow(() -> new NotFoundException("Batch not found"));
            t.setBatch(batch);
        }

        if (req.getCourseProctorId() != null) {
            User cp = userRepo.findById(req.getCourseProctorId())
                    .orElseThrow(() -> new NotFoundException("Course proctor not found"));
            t.setCourseProctor(cp);
        }

        if (req.getClassProctorId() != null) {
            User cls = userRepo.findById(req.getClassProctorId())
                    .orElseThrow(() -> new NotFoundException("Class proctor not found"));
            t.setClassProctor(cls);
        }

        Trainee saved = traineeRepo.save(t);
        return mapToDto(saved);
    }

    // ---------------------------- DELETE (Soft) ----------------------------

    public void disableTrainee(Long id) {
        Trainee t = traineeRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Trainee not found"));

        t.setStatus("INACTIVE");
        traineeRepo.save(t);
    }
}