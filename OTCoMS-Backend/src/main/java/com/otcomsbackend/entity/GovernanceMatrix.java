package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "governance_matrix", uniqueConstraints = @UniqueConstraint(name = "uq_matrix_category_count", columnNames = {
        "category_id", "repeated_count" }), indexes = {
                @Index(name = "idx_matrix_category", columnList = "category_id"),
                @Index(name = "idx_matrix_repeated_count", columnList = "repeated_count")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GovernanceMatrix {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "matrix_id")
    private Long matrixId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false, foreignKey = @ForeignKey(name = "fk_matrix_category"))
    private InfractionCategory category;

    @Column(name = "repeated_count", nullable = false)
    private Integer repeatedCount;

    @Column(name = "penalty_type", length = 150)
    private String penaltyType; // e.g. Verbal Warning, Suspension

    @Column(name = "memo", length = 150)
    private String memo; // "Memo Issued" or NULL

    @Column(name = "showcause", length = 150)
    private String showcause; // "Show Cause Notice" or NULL

    @Column(name = "counselling", length = 150)
    private String counselling; // "Counselling Scheduled" or NULL

    @Column(name = "created_time", nullable = false, updatable = false)
    private OffsetDateTime createdTime;

    @PrePersist
    public void prePersist() {
        this.createdTime = OffsetDateTime.now();
    }
}