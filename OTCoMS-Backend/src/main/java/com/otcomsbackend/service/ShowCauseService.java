package com.otcomsbackend.service;

import com.otcomsbackend.dto.memo.ShowCauseResponse;
import com.otcomsbackend.dto.penalty.ShowCauseResponseRequest;
import com.otcomsbackend.entity.ShowCauseNotice;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.PenaltyRegisterRepository;
import com.otcomsbackend.repository.ShowCauseNoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ShowCauseService {

    private final ShowCauseNoticeRepository showCauseRepo;
    private final PenaltyRegisterRepository penaltyRepo;
    private final EmailService emailService;

    /**
     * Trainee responds to a show cause notice.
     */
    @Transactional
    public ShowCauseResponse respond(ShowCauseResponseRequest req) {
        ShowCauseNotice sc = showCauseRepo.findById(req.getScId())
                .orElseThrow(() -> new NotFoundException("Show cause notice not found"));

        // if (sc.getTrainee() == null ||
        // !sc.getTrainee().getTraineeId().equals(authenticatedUserId)) {
        // throw new ForbiddenException("Not authorized to respond to this show cause");
        // }

        sc.setResponseText(req.getResponseText());
        sc.setResponseDate(OffsetDateTime.now());
        sc.setStatus("RESPONDED");
        showCauseRepo.save(sc);

        // update penalty register referencing this show cause
        penaltyRepo.findAll().stream()
                .filter(p -> p.getShowCauseNotice() != null && p.getShowCauseNotice().getScId().equals(sc.getScId()))
                .findFirst()
                .ifPresent(pr -> {
                    pr.setStatus("RESPONDED");
                    penaltyRepo.save(pr);
                });

        // Send response emails
        sendResponseEmails(sc);

        return new ShowCauseResponse(
                sc.getScId(),
                sc.getTrainee() != null ? sc.getTrainee().getTraineeId() : null,
                sc.getIssuedBy() != null ? sc.getIssuedBy().getUserId() : null,
                sc.getSubject(),
                sc.getIssueDate(),
                sc.getResponseText(),
                sc.getResponseDate(),
                sc.getStatus());

    }

    public List<ShowCauseResponse> getShowCauseByTrainee(Long traineeId) {

        // Only return show-cause notices that are not RESPONDED
        List<ShowCauseNotice> list = showCauseRepo.findByTrainee_TraineeIdAndStatusNot(traineeId, "RESPONDED");

        if (list.isEmpty()) {
            return List.of();
        }

        return list.stream()
                .map(sc -> new ShowCauseResponse(
                        sc.getScId(),
                        sc.getTrainee() != null ? sc.getTrainee().getTraineeId() : null,
                        sc.getIssuedBy() != null ? sc.getIssuedBy().getUserId() : null,
                        sc.getSubject(),
                        sc.getIssueDate(),
                        sc.getResponseText(),
                        sc.getResponseDate(),
                        sc.getStatus()))
                .toList();
    }

    private void sendResponseEmails(ShowCauseNotice sc) {
        var trainee = sc.getTrainee();
        var proctor = trainee.getCourseProctor();

        // Formatter for IST human-readable format
        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                .ofPattern("dd MMM yyyy, hh:mm a")
                .withZone(java.time.ZoneId.of("Asia/Kolkata"));

        // Email to trainee
        java.util.Map<String, String> traineeVars = java.util.Map.of(
                "traineeName", trainee.getName(),
                "scId", String.valueOf(sc.getScId()),
                "scSubject", sc.getSubject(),
                "scIssueDate", sc.getIssueDate()
                        .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter),
                "responseText", sc.getResponseText(),
                "respondedTime", sc.getResponseDate()
                        .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter));

        try {
            emailService.sendTemplatedEmail(trainee.getEmail(),
                    "Show Cause Response Confirmation — Show Cause #" + sc.getScId(),
                    "showcause-responded-trainee", traineeVars);
        } catch (Exception ex) {
            // Log or handle email failure
        }

        // Email to course proctor
        if (proctor != null) {
            java.util.Map<String, String> proctorVars = java.util.Map.of(
                    "proctorName", proctor.getName(),
                    "traineeId", String.valueOf(trainee.getTraineeId()),
                    "traineeName", trainee.getName(),
                    "scId", String.valueOf(sc.getScId()),
                    "scSubject", sc.getSubject(),
                    "scIssueDate", sc.getIssueDate()
                            .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter),
                    "responseText", sc.getResponseText(),
                    "respondedTime", sc.getResponseDate()
                            .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter));

            try {
                emailService.sendTemplatedEmail(proctor.getEmail(),
                        "Show Cause Responded by Trainee — Show Cause #" + sc.getScId(),
                        "showcause-responded-proctor", proctorVars);
            } catch (Exception ex) {
                // Log or handle email failure
            }
        }
    }

    public ShowCauseResponse getShowCauseByIdAndTrainee(Long scId, Long traineeId) {
        ShowCauseNotice sc = showCauseRepo.findById(scId)
                .orElseThrow(() -> new NotFoundException("Show cause notice not found"));

        if (sc.getTrainee() == null || !sc.getTrainee().getTraineeId().equals(traineeId)) {
            throw new NotFoundException("Show cause notice not found for this trainee");
        }

        if (!"ISSUED".equals(sc.getStatus())) {
            return null;
        }

        return new ShowCauseResponse(
                sc.getScId(),
                sc.getTrainee().getTraineeId(),
                sc.getIssuedBy() != null ? sc.getIssuedBy().getUserId() : null,
                sc.getSubject(),
                sc.getIssueDate(),
                sc.getResponseText(),
                sc.getResponseDate(),
                sc.getStatus());
    }
}