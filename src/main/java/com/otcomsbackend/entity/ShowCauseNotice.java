package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "show_cause_notices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShowCauseNotice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "sc_id")
    private Long scId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trainee_id", nullable = false)
    private Trainee trainee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issued_by", nullable = false)
    private User issuedBy;

    @Column(name = "subject", length = 255)
    private String subject;

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "issue_date")
    private OffsetDateTime issueDate;

    @Column(name = "response_text", columnDefinition = "TEXT")
    private String responseText; // trainee response

    @Column(name = "response_date")
    private OffsetDateTime responseDate; // when trainee responded

    @Column(name = "status", length = 50)
    private String status = "ISSUED";

    @PrePersist
    public void prePersist() {
        issueDate = OffsetDateTime.now();
    }
}