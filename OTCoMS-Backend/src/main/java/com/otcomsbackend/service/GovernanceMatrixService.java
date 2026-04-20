package com.otcomsbackend.service;

import com.otcomsbackend.dto.admin.GovernanceMatrixRequest;
import com.otcomsbackend.dto.admin.GovernanceMatrixResponse;
import com.otcomsbackend.entity.GovernanceMatrix;
import com.otcomsbackend.entity.InfractionCategory;
import com.otcomsbackend.exception.BadRequestException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.GovernanceMatrixRepository;
import com.otcomsbackend.repository.InfractionCategoryRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GovernanceMatrixService {

    private final GovernanceMatrixRepository repo;
    private final InfractionCategoryRepository categoryRepo;

    private final DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private GovernanceMatrixResponse mapToDto(GovernanceMatrix g) {
        GovernanceMatrixResponse r = new GovernanceMatrixResponse();
        r.setMatrixId(g.getMatrixId());
        r.setCategoryId(g.getCategory().getCategoryId());
        r.setCategoryName(g.getCategory().getCategoryName());
        r.setRepeatedCount(g.getRepeatedCount());
        r.setPenaltyType(g.getPenaltyType());
        r.setMemo(g.getMemo());
        r.setShowcause(g.getShowcause());
        r.setCounselling(g.getCounselling());
        r.setCreatedTime(g.getCreatedTime() != null ? g.getCreatedTime().format(dtf) : null);
        return r;
    }

    public List<GovernanceMatrixResponse> getAll() {
        return repo.findAll().stream()
                .sorted(Comparator.comparing((GovernanceMatrix g) -> g.getCategory().getCategoryName())
                        .thenComparing(GovernanceMatrix::getRepeatedCount))
                .map(this::mapToDto)
                .toList();
    }

    // PAGINATION
    public com.otcomsbackend.payload.PaginatedResponse<GovernanceMatrixResponse> getAll(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page), Math.max(1, size), org.springframework.data.domain.Sort.by("matrixId").ascending());

        org.springframework.data.domain.Page<GovernanceMatrix> results = repo.findAll(pageable);

        java.util.List<GovernanceMatrixResponse> dtoList = results.getContent().stream()
                .map(this::mapToDto).toList();

        return new com.otcomsbackend.payload.PaginatedResponse<>(
                results.getNumber(),
                results.getSize(),
                results.getTotalElements(),
                results.getTotalPages(),
                dtoList);
    }

    public GovernanceMatrixResponse get(Long id) {
        GovernanceMatrix g = repo.findById(id).orElseThrow(() -> new NotFoundException("Governance entry not found"));
        return mapToDto(g);
    }

    public GovernanceMatrixResponse create(GovernanceMatrixRequest req) {
        InfractionCategory cat = categoryRepo.findById(req.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Infraction category not found"));

        // uniqueness check
        if (repo.findByCategoryAndRepeatedCount(cat, req.getRepeatedCount()).isPresent())
            throw new BadRequestException("Entry for this category and repeatedCount already exists");

        GovernanceMatrix g = GovernanceMatrix.builder()
                .category(cat)
                .repeatedCount(req.getRepeatedCount())
                .penaltyType(req.getPenaltyType())
                .memo(req.getMemo())
                .showcause(req.getShowcause())
                .counselling(req.getCounselling())
                .build();

        GovernanceMatrix saved = repo.save(g);
        return mapToDto(saved);
    }

    public GovernanceMatrixResponse update(Long id, GovernanceMatrixRequest req) {
        GovernanceMatrix existing = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Governance entry not found"));

        // if category changed
        if (req.getCategoryId() != null && !existing.getCategory().getCategoryId().equals(req.getCategoryId())) {
            InfractionCategory cat = categoryRepo.findById(req.getCategoryId())
                    .orElseThrow(() -> new NotFoundException("Infraction category not found"));
            existing.setCategory(cat);
        }

        if (req.getRepeatedCount() != null && !req.getRepeatedCount().equals(existing.getRepeatedCount())) {
            // check unique
            InfractionCategory cat = existing.getCategory();
            if (repo.findByCategoryAndRepeatedCount(cat, req.getRepeatedCount()).isPresent())
                throw new BadRequestException("Entry for this category and repeatedCount already exists");
            existing.setRepeatedCount(req.getRepeatedCount());
        }

        if (req.getPenaltyType() != null)
            existing.setPenaltyType(req.getPenaltyType());
        if (req.getMemo() != null)
            existing.setMemo(req.getMemo());
        if (req.getShowcause() != null)
            existing.setShowcause(req.getShowcause());
        if (req.getCounselling() != null)
            existing.setCounselling(req.getCounselling());

        GovernanceMatrix saved = repo.save(existing);
        return mapToDto(saved);
    }

    public void delete(Long id) {
        GovernanceMatrix g = repo.findById(id).orElseThrow(() -> new NotFoundException("Governance entry not found"));
        repo.deleteById(id);
    }
}
