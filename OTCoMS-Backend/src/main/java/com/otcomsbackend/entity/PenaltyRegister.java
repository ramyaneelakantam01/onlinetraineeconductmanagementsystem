package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "penalty_register", indexes = @Index(name = "idx_penalty_infraction", columnList = "infraction_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PenaltyRegister {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "penalty_id")
    private Long penaltyId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "infraction_id", nullable = false, foreignKey = @ForeignKey(name = "fk_penalty_infraction"))
    private Infraction infraction;

    @Column(name = "penalty_type", nullable = false, length = 150)
    private String penaltyType; // Fine, Warning, Suspension, etc.

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "status", nullable = false, length = 50)
    private String status = "PENDING"; // PENDING / ISSUED / COMPLETED

    @Column(name = "created_time", updatable = false, nullable = false)
    private OffsetDateTime createdTime;

    @Column(name = "closed_time")
    private OffsetDateTime closedTime;

    // @ManyToOne(fetch = FetchType.LAZY)
    // @JoinColumn(name = "created_by", foreignKey = @ForeignKey(name =
    // "fk_penalty_created_by"))
    // private User createdBy;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "memo_id", referencedColumnName = "memo_id")
    private Memo memo;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "show_cause_id", referencedColumnName = "sc_id")
    private ShowCauseNotice showCauseNotice;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "counselling_id", referencedColumnName = "counselling_id")
    private Counselling counselling;

    @PrePersist
    public void prePersist() {
        createdTime = OffsetDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        if ("COMPLETED".equalsIgnoreCase(status) && closedTime == null) {
            closedTime = OffsetDateTime.now();
        }
    }
}