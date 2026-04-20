package com.otcomsbackend.service;

import com.otcomsbackend.dto.penalty.PenaltyStatusUpdateResponse;
import com.otcomsbackend.dto.memo.CounsellingResponse;
import com.otcomsbackend.dto.memo.MemoResponse;
import com.otcomsbackend.dto.memo.ShowCauseResponse;
import com.otcomsbackend.dto.penalty.PenaltyResponse;
import com.otcomsbackend.dto.penalty.PenaltyStatusUpdateRequest;
import com.otcomsbackend.entity.Infraction;
import com.otcomsbackend.entity.PenaltyRegister;
import com.otcomsbackend.entity.Trainee;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.exception.ForbiddenException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.PenaltyRegisterRepository;
import com.otcomsbackend.repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PenaltyService {

        private final PenaltyRegisterRepository penaltyRepo;
        private final UserRepository userRepo;
        private final EmailService emailService;

        // -------------------------
        // UPDATE STATUS
        // -------------------------
        @Transactional
        public PenaltyStatusUpdateResponse updateStatus(PenaltyStatusUpdateRequest req, Long authenticatedUserId) {

                PenaltyRegister p = penaltyRepo.findById(req.getPenaltyId())
                                .orElseThrow(() -> new NotFoundException("Penalty not found"));

                User actor = userRepo.findById(authenticatedUserId)
                                .orElseThrow(() -> new NotFoundException("User not found"));

                boolean isCourseProctor = actor.getRoles().stream()
                                .anyMatch(r -> "COURSE_PROCTOR".equalsIgnoreCase(r.getRoleName()));

                if (!isCourseProctor) {
                        throw new ForbiddenException("Only course proctor can update penalty status");
                }

                p.setStatus(req.getStatus());

                if ("CLOSED".equalsIgnoreCase(req.getStatus()) || "COMPLETED".equalsIgnoreCase(req.getStatus())) {
                        p.setClosedTime(OffsetDateTime.now());
                }

                PenaltyRegister saved = penaltyRepo.save(p);

                // send status update email to trainee (best-effort)
                try {
                        if (saved.getInfraction() != null && saved.getInfraction().getTrainee() != null) {
                                var trainee = saved.getInfraction().getTrainee();

                                // Formatter for IST human-readable format
                                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                                                .ofPattern("dd MMM yyyy, hh:mm a")
                                                .withZone(java.time.ZoneId.of("Asia/Kolkata"));

                                java.util.Map<String, String> vars = java.util.Map.of(
                                                "traineeName", trainee.getName(),
                                                "penaltyId", String.valueOf(saved.getPenaltyId()),
                                                "penaltyType", saved.getPenaltyType(),
                                                "status", saved.getStatus(),
                                                "remarks", saved.getRemarks() == null ? "" : saved.getRemarks(),
                                                "updatedByName", actor.getName() == null ? "" : actor.getName(),
                                                "updatedDate", java.time.OffsetDateTime.now()
                                                                .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata"))
                                                                .format(formatter));

                                emailService.sendTemplatedEmail(trainee.getEmail(),
                                                "Penalty status updated — Penalty #" + saved.getPenaltyId(),
                                                "penalty-status-updated", vars);
                        }
                } catch (Exception ignored) {
                        // don't break business logic when mail fails
                }

                return new PenaltyStatusUpdateResponse(
                                saved.getPenaltyId(),
                                saved.getInfraction() != null ? saved.getInfraction().getInfractionId() : null,
                                saved.getPenaltyType(),
                                saved.getStatus(),
                                saved.getCreatedTime(),
                                saved.getClosedTime());
        }

        // -------------------------
        // GET PENALTIES BASED ON ROLE
        // -------------------------
        public List<PenaltyResponse> getPenalties(Long userId) {

                User user = userRepo.findById(userId)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                boolean isAdmin = user.getRoles().stream()
                                .anyMatch(r -> r.getRoleName().equals("ADMIN"));

                boolean isCourseProctor = user.getRoles().stream()
                                .anyMatch(r -> r.getRoleName().equals("COURSE_PROCTOR"));

                boolean isClassProctor = user.getRoles().stream()
                                .anyMatch(r -> r.getRoleName().equals("CLASS_PROCTOR"));

                System.out.println("User ID = " + userId);
                System.out.println("Is admin: " + isAdmin);
                System.out.println("Is CP: " + isCourseProctor);

                long count = penaltyRepo.count();
                System.out.println("Total penalties in DB = " + count);

                long cpCount = penaltyRepo
                                .findByInfraction_Trainee_CourseProctor_UserId(userId)
                                .size();
                System.out.println("CP visible penalties = " + cpCount);

                if (!isCourseProctor && isClassProctor) {
                        throw new ForbiddenException("Access denied: Class Proctors cannot view penalties");
                }

                if (isAdmin) {
                        return penaltyRepo.findAll().stream().map(this::toResponse).toList();
                }

                if (isCourseProctor) {
                        return penaltyRepo
                                        .findByInfraction_Trainee_CourseProctor_UserId(userId)
                                        .stream()
                                        .map(this::toResponse)
                                        .toList();
                }

                throw new RuntimeException("Unauthorized");
        }

        // -------------------------
        // MAP ENTITY → DTO
        // -------------------------
        private PenaltyResponse toResponse(PenaltyRegister p) {

                Trainee t = p.getInfraction().getTrainee();
                Infraction inf = p.getInfraction();

                // Memo mapping
                MemoResponse memo = p.getMemo() != null ? new MemoResponse(
                                p.getMemo().getMemoId(),
                                p.getMemo().getStatus(),
                                p.getMemo().getSubject(),
                                p.getMemo().isRead(),
                                p.getMemo().getReadTime(),
                                p.getMemo().getIssueDate(),
                                t.getTraineeId()) : null;

                // Show Cause
                ShowCauseResponse sc = p.getShowCauseNotice() != null ? new ShowCauseResponse(
                                p.getShowCauseNotice().getScId(),
                                t.getTraineeId(),
                                p.getShowCauseNotice().getIssuedBy().getUserId(),
                                p.getShowCauseNotice().getSubject(),
                                p.getShowCauseNotice().getIssueDate(),
                                p.getShowCauseNotice().getResponseText(),
                                p.getShowCauseNotice().getResponseDate(),
                                p.getShowCauseNotice().getStatus()) : null;

                // Counselling
                CounsellingResponse counselling = p.getCounselling() != null ? new CounsellingResponse(
                                p.getCounselling().getCounsellingId(),
                                t.getTraineeId(),
                                p.getCounselling().getConductedBy() != null
                                                ? p.getCounselling().getConductedBy().getUserId()
                                                : null,
                                p.getCounselling().getConductedBy() != null
                                                ? p.getCounselling().getConductedBy().getName()
                                                : null,
                                p.getCounselling().getSessionNotes(),
                                p.getCounselling().getSessionDate(),
                                p.getCounselling().getStatus()) : null;

                // Final DTO return
                return new PenaltyResponse(
                                p.getPenaltyId(),
                                p.getPenaltyType(),
                                p.getStatus(),
                                p.getRemarks(),
                                p.getCreatedTime(),
                                p.getClosedTime(),

                                // Trainee
                                t.getTraineeId(),
                                t.getName(),
                                t.getEmail(),
                                t.getPhone(),

                                // Infraction
                                inf.getInfractionId(),
                                inf.getRemarks(),
                                inf.getCategory().getCategoryName(),
                                inf.getCategory().getType().getTypeName(),
                                inf.getIncidentTime(),
                                inf.getCreatedTime(),

                                // Linked documents
                                memo,
                                sc,
                                counselling);
        }
}