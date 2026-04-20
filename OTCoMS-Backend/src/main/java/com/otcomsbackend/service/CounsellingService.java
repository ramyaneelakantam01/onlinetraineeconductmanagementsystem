package com.otcomsbackend.service;

import com.otcomsbackend.dto.memo.CounsellingResponse;
import com.otcomsbackend.dto.penalty.CounsellingCompleteRequest;
import com.otcomsbackend.dto.penalty.CounsellingScheduleRequest;
import com.otcomsbackend.entity.Counselling;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.exception.ForbiddenException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.CounsellingRepository;
import com.otcomsbackend.repository.UserRepository;
import com.otcomsbackend.repository.PenaltyRegisterRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;

@Service
@RequiredArgsConstructor
public class CounsellingService {

        private final CounsellingRepository counsellingRepo;
        private final UserRepository userRepo;
        private final PenaltyRegisterRepository penaltyRepo;
        private final EmailService emailService;

        /**
         * Course proctor schedules counselling (sets sessionDate, changes status to
         * IN_PROGRESS).
         */
        @Transactional
        public CounsellingResponse schedule(CounsellingScheduleRequest req, Long authenticatedUserId) {
                Counselling c = counsellingRepo.findById(req.getCounsellingId())
                                .orElseThrow(() -> new NotFoundException("Counselling not found"));

                // course proctor check (must be COURSE_PROCTOR role)
                User actor = userRepo.findById(authenticatedUserId)
                                .orElseThrow(() -> new NotFoundException("User not found"));
                boolean isCourseProctor = actor.getRoles().stream()
                                .anyMatch(r -> "COURSE_PROCTOR".equalsIgnoreCase(r.getRoleName()));
                if (!isCourseProctor)
                        throw new ForbiddenException("Only course proctor can schedule counselling");

                // course proctor check (must be COURSE_PROCTOR role)
                User counsellor = userRepo.findById(req.getConductedById())
                                .orElseThrow(() -> new NotFoundException("Counsellor not found"));

                c.setConductedBy(counsellor);
                c.setSessionDate(req.getSessionDate() != null ? req.getSessionDate() : OffsetDateTime.now());
                c.setStatus("IN_PROGRESS");
                counsellingRepo.save(c);

                // update associated penalty status to IN_PROGRESS if present
                penaltyRepo.findAll().stream()
                                .filter(p -> p.getCounselling() != null
                                                && p.getCounselling().getCounsellingId().equals(c.getCounsellingId()))
                                .findFirst()
                                .ifPresent(pr -> {
                                        pr.setStatus("IN_PROGRESS");
                                        penaltyRepo.save(pr);
                                });

                // Send scheduled email to trainee
                sendScheduledEmail(c);

                return new CounsellingResponse(
                                c.getCounsellingId(),
                                c.getTrainee() != null ? c.getTrainee().getTraineeId() : null,
                                c.getConductedBy() != null ? c.getConductedBy().getUserId() : null,
                                c.getConductedBy() != null ? c.getConductedBy().getName() : null,
                                c.getSessionNotes(),
                                c.getSessionDate(),
                                c.getStatus());

        }

        /**
         * Course proctor completes counselling: sets conductedBy, sessionNotes,
         * status=COMPLETED.
         */
        @Transactional
        public CounsellingResponse complete(CounsellingCompleteRequest req, Long authenticatedUserId) {
                Counselling c = counsellingRepo.findById(req.getCounsellingId())
                                .orElseThrow(() -> new NotFoundException("Counselling not found"));

                // course proctor check
                User actor = userRepo.findById(authenticatedUserId)
                                .orElseThrow(() -> new NotFoundException("User not found"));
                boolean isCourseProctor = actor.getRoles().stream()
                                .anyMatch(r -> "COURSE_PROCTOR".equalsIgnoreCase(r.getRoleName()));
                if (!isCourseProctor)
                        throw new ForbiddenException("Only course proctor can complete counselling");

                c.setSessionNotes(req.getSessionNotes());
                c.setStatus("COMPLETED");
                c.setSessionDate(c.getSessionDate() == null ? OffsetDateTime.now() : c.getSessionDate());
                counsellingRepo.save(c);

                // update penalty register to COMPLETED if present
                penaltyRepo.findAll().stream()
                                .filter(p -> p.getCounselling() != null
                                                && p.getCounselling().getCounsellingId().equals(c.getCounsellingId()))
                                .findFirst()
                                .ifPresent(pr -> {
                                        pr.setStatus("COMPLETED");
                                        penaltyRepo.save(pr);
                                });

                // Send completed email to trainee
                sendCompletedEmail(c);

                return new CounsellingResponse(
                                c.getCounsellingId(),
                                c.getTrainee() != null ? c.getTrainee().getTraineeId() : null,
                                c.getConductedBy() != null ? c.getConductedBy().getUserId() : null,
                                c.getConductedBy() != null ? c.getConductedBy().getName() : null,
                                c.getSessionNotes(),
                                c.getSessionDate(),
                                c.getStatus());

        }

        private void sendScheduledEmail(Counselling c) {
                var trainee = c.getTrainee();

                // Formatter for IST human-readable format
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                                .ofPattern("dd MMM yyyy, hh:mm a")
                                .withZone(java.time.ZoneId.of("Asia/Kolkata"));

                java.util.Map<String, String> vars = java.util.Map.of(
                                "traineeName", trainee.getName(),
                                "counsellingId", String.valueOf(c.getCounsellingId()),
                                "conductedByName", c.getConductedBy() != null ? c.getConductedBy().getName() : "TBD",
                                "sessionDate", c.getSessionDate()
                                                .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata"))
                                                .format(formatter),
                                "status", c.getStatus());

                try {
                        emailService.sendTemplatedEmail(trainee.getEmail(),
                                        "Counselling Session Scheduled — Counselling #" + c.getCounsellingId(),
                                        "counselling-scheduled-trainee", vars);
                } catch (Exception ex) {
                        // Log or handle email failure
                }
        }

        private void sendCompletedEmail(Counselling c) {
                var trainee = c.getTrainee();

                // Formatter for IST human-readable format
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                                .ofPattern("dd MMM yyyy, hh:mm a")
                                .withZone(java.time.ZoneId.of("Asia/Kolkata"));

                java.util.Map<String, String> vars = java.util.Map.of(
                                "traineeName", trainee.getName(),
                                "counsellingId", String.valueOf(c.getCounsellingId()),
                                "conductedByName", c.getConductedBy() != null ? c.getConductedBy().getName() : "N/A",
                                "sessionDate", c.getSessionDate()
                                                .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata"))
                                                .format(formatter),
                                "sessionNotes", c.getSessionNotes() != null ? c.getSessionNotes() : "",
                                "status", c.getStatus());

                try {
                        emailService.sendTemplatedEmail(trainee.getEmail(),
                                        "Counselling Session Completed — Counselling #" + c.getCounsellingId(),
                                        "counselling-completed-trainee", vars);
                } catch (Exception ex) {
                        // Log or handle email failure
                }
        }
}