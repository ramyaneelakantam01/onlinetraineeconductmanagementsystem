package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "memos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Memo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "memo_id")
    private Long memoId;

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

    @Column(name = "status", length = 50)
    private String status = "ISSUED";

    @Column(name = "is_read", nullable = false)
    private boolean isRead = false;

    @Column(name = "read_time")
    private OffsetDateTime readTime;

    @PrePersist
    public void prePersist() {
        issueDate = OffsetDateTime.now();
    }
}