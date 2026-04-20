package com.otcomsbackend.service;

import com.otcomsbackend.dto.infraction.InfractionCreateRequest;
import com.otcomsbackend.dto.infraction.InfractionResponse;
import com.otcomsbackend.entity.*;
import com.otcomsbackend.exception.BadRequestException;
import com.otcomsbackend.exception.ForbiddenException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.InfractionCategoryRepository;
import com.otcomsbackend.repository.InfractionRepository;
import com.otcomsbackend.repository.TraineeRepository;
import com.otcomsbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InfractionService {

    private final InfractionRepository infractionRepo;
    private final UserRepository userRepo;
    private final TraineeRepository traineeRepo;
    private final InfractionCategoryRepository categoryRepo;
    private final PenaltyAssignmentService penaltyAssignmentService; // <-- NEW

    /**
     * Create an infraction (CLASS_PROCTOR ONLY) and trigger penalty assignment
     * engine.
     */
    @Transactional
    public InfractionResponse createInfraction(InfractionCreateRequest req, Long authenticatedUserId) {

        User reporter = userRepo.findById(authenticatedUserId)
                .orElseThrow(() -> new NotFoundException("Reporter not found"));

        // ensure reporter has CLASS_PROCTOR role
        Set<Role> roles = reporter.getRoles();
        boolean isClassProctor = roles.stream()
                .anyMatch(r -> "CLASS_PROCTOR".equalsIgnoreCase(r.getRoleName()));

        if (!isClassProctor) {
            throw new ForbiddenException("Only CLASS_PROCTOR can record infractions");
        }

        Trainee trainee = traineeRepo.findById(req.getTraineeId())
                .orElseThrow(() -> new NotFoundException("Trainee not found"));

        InfractionCategory category = categoryRepo.findById(req.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found"));

        Infraction inf = Infraction.builder()
                .trainee(trainee)
                .category(category)
                .reportedBy(reporter)
                .remarks(req.getRemarks())
                .status("RECORDED")
                .createdTime(OffsetDateTime.now())
                .build();

        // parse incident time
        if (req.getIncidentTime() != null && !req.getIncidentTime().isBlank()) {
            try {
                inf.setIncidentTime(OffsetDateTime.parse(req.getIncidentTime()));
            } catch (DateTimeParseException ex) {
                throw new BadRequestException("Invalid incidentTime format. Use ISO-8601.");
            }
        }

        // save record first
        Infraction saved = infractionRepo.save(inf);

        // 🔥 AUTO-PENALTY ENGINE TRIGGER
        penaltyAssignmentService.processPenaltyForInfraction(saved.getInfractionId());

        return toResponse(saved);
    }

    public InfractionResponse getById(Long id) {
        Infraction inf = infractionRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Infraction not found"));
        return toResponse(inf);
    }

    public List<InfractionResponse> listForTrainee(Long traineeId) {
        return infractionRepo.findByTrainee_TraineeId(traineeId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<InfractionResponse> listAll() {
        return infractionRepo.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<InfractionResponse> listReportedBy(Long userId) {
        return infractionRepo.findByReportedBy_UserId(userId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // PAGINATION: list infractions reported by a user
    public com.otcomsbackend.payload.PaginatedResponse<InfractionResponse> listReportedBy(Long userId, int page,
            int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page), Math.max(1, size),
                org.springframework.data.domain.Sort.by("infractionId").descending());

        org.springframework.data.domain.Page<Infraction> results = infractionRepo.findByReportedBy_UserId(userId,
                pageable);

        java.util.List<InfractionResponse> dtoList = results.getContent().stream().map(this::toResponse).toList();

        return new com.otcomsbackend.payload.PaginatedResponse<>(
                results.getNumber(),
                results.getSize(),
                results.getTotalElements(),
                results.getTotalPages(),
                dtoList);
    }

    private InfractionResponse toResponse(Infraction inf) {
        return InfractionResponse.builder()
                .infractionId(inf.getInfractionId())
                .traineeId(inf.getTrainee().getTraineeId())
                .traineeName(inf.getTrainee().getName())
                .categoryId(inf.getCategory().getCategoryId())
                .categoryName(inf.getCategory().getCategoryName())
                .typeName(inf.getCategory().getType().getTypeName())
                .reportedById(inf.getReportedBy().getUserId())
                .reportedByName(inf.getReportedBy().getName())
                .remarks(inf.getRemarks())
                .status(inf.getStatus())
                .incidentTime(inf.getIncidentTime())
                .createdTime(inf.getCreatedTime())
                .build();
    }
}