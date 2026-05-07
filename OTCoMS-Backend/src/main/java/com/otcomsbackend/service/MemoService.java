package com.otcomsbackend.service;

import com.otcomsbackend.dto.memo.MemoResponse;
import com.otcomsbackend.dto.penalty.MemoAcknowledgeRequest;
import com.otcomsbackend.entity.Memo;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.MemoRepository;
import com.otcomsbackend.repository.PenaltyRegisterRepository;
import com.otcomsbackend.repository.TraineeRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MemoService {

    private final MemoRepository memoRepo;
    private final PenaltyRegisterRepository penaltyRepo;
    private final TraineeRepository traineeRepo;
    private final EmailService emailService;

    /**
     * Trainee acknowledges memo: marks read, sets readTime, updates status to
     * ACKNOWLEDGED,
     * and updates related PenaltyRegister.status if present.
     */
    @Transactional
    public MemoResponse acknowledgeMemo(MemoAcknowledgeRequest req) {

        Memo memo = memoRepo.findById(req.getMemoId())
                .orElseThrow(() -> new NotFoundException("Memo not found"));

        // Only owner can acknowledge
        // if (!memo.getTrainee().getTraineeId().equals(authenticatedUserId)) {
        // throw new ForbiddenException("Not allowed to acknowledge this memo");
        // }

        if (!memo.isRead()) {
            memo.setRead(true);
            memo.setReadTime(OffsetDateTime.now());
            memo.setStatus("ACKNOWLEDGED");
            memo = memoRepo.save(memo);
        }

        // Update penalty register
        penaltyRepo.findByMemo_MemoId(memo.getMemoId())
                .ifPresent(p -> {
                    p.setStatus("ACKNOWLEDGED");
                    penaltyRepo.save(p);
                });

        // Send acknowledgment emails
        sendAcknowledgmentEmails(memo);

        // Return DTO to avoid Lazy Loading issues
        return new MemoResponse(
                memo.getMemoId(),
                memo.getStatus(),
                memo.getSubject(),
                memo.isRead(),
                memo.getReadTime(),
                memo.getIssueDate(),
                memo.getTrainee().getTraineeId());
    }

    public List<MemoResponse> getMemosByTrainee(Long traineeId) {

        // Validate trainee exists
        traineeRepo.findById(traineeId)
                .orElseThrow(() -> new NotFoundException("Trainee not found"));

        // Only return memos that are not acknowledged
        List<Memo> memos = memoRepo.findByTrainee_TraineeIdAndStatusNot(traineeId, "ACKNOWLEDGED");

        return memos.stream().map(this::toResponse).toList();
    }

    private MemoResponse toResponse(Memo memo) {
        return new MemoResponse(
                memo.getMemoId(),
                memo.getStatus(),
                memo.getSubject(),
                memo.isRead(),
                memo.getReadTime(),
                memo.getIssueDate(),
                memo.getTrainee().getTraineeId());
    }

    public MemoResponse getMemoByIdAndTrainee(Long memoId, Long traineeId) {
        Memo memo = memoRepo.findById(memoId)
                .orElseThrow(() -> new NotFoundException("Memo not found"));

        if (!memo.getTrainee().getTraineeId().equals(traineeId)) {
            throw new NotFoundException("Memo not found for this trainee");
        }

        if (!"ISSUED".equals(memo.getStatus())) {
            return null;
        }

        return toResponse(memo);
    }

    private void sendAcknowledgmentEmails(Memo memo) {
        var trainee = memo.getTrainee();
        var proctor = trainee.getCourseProctor();

        // Formatter for IST human-readable format
        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter
                .ofPattern("dd MMM yyyy, hh:mm a")
                .withZone(java.time.ZoneId.of("Asia/Kolkata"));

        // Email to trainee
        java.util.Map<String, String> traineeVars = java.util.Map.of(
                "traineeName", trainee.getName(),
                "memoId", String.valueOf(memo.getMemoId()),
                "memoSubject", memo.getSubject(),
                "memoIssueDate", memo.getIssueDate()
                        .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter),
                "acknowledgedTime", memo.getReadTime()
                        .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter));

        try {
            emailService.sendTemplatedEmail(trainee.getEmail(),
                    "Memo Acknowledgment Confirmation — Memo #" + memo.getMemoId(),
                    "memo-acknowledged-trainee", traineeVars);
        } catch (Exception ex) {
            // Log or handle email failure
        }

        // Email to course proctor
        if (proctor != null) {
            java.util.Map<String, String> proctorVars = java.util.Map.of(
                    "proctorName", proctor.getName(),
                    "traineeId", String.valueOf(trainee.getTraineeId()),
                    "traineeName", trainee.getName(),
                    "memoId", String.valueOf(memo.getMemoId()),
                    "memoSubject", memo.getSubject(),
                    "memoIssueDate", memo.getIssueDate()
                            .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter),
                    "acknowledgedTime", memo.getReadTime()
                            .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata")).format(formatter));

            try {
                emailService.sendTemplatedEmail(proctor.getEmail(),
                        "Memo Acknowledged by Trainee — Memo #" + memo.getMemoId(),
                        "memo-acknowledged-proctor", proctorVars);
            } catch (Exception ex) {
                // Log or handle email failure
            }
        }
    }
}