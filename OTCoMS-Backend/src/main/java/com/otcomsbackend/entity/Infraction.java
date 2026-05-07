package com.otcomsbackend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "infractions", indexes = {
        @Index(name = "idx_infraction_trainee", columnList = "trainee_id"),
        @Index(name = "idx_infraction_category", columnList = "category_id"),
        @Index(name = "idx_infraction_reported_by", columnList = "reported_by")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(onlyExplicitlyIncluded = true)
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Infraction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "infraction_id")
    @ToString.Include
    private Long infractionId;

    // Trainee (owner of the infraction)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trainee_id", nullable = false, foreignKey = @ForeignKey(name = "fk_infraction_trainee"))
    @NotNull
    private Trainee trainee;

    // Category (Late attendance, Improper turnout, etc.)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false, foreignKey = @ForeignKey(name = "fk_infraction_category"))
    @NotNull
    private InfractionCategory category;

    // User who reported (Class Proctor). Reference to users.userId
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reported_by", nullable = false, foreignKey = @ForeignKey(name = "fk_infraction_reported_by"))
    @NotNull
    private User reportedBy;

    // Optional textual remarks/details of the incident
    @Column(name = "remarks", columnDefinition = "text")
    private String remarks;

    // When the incident happened (if different from created time). optional
    @Column(name = "incident_time")
    private OffsetDateTime incidentTime;

    // When record created in system
    @Column(name = "created_time", nullable = false, updatable = false)
    private OffsetDateTime createdTime;

    // status (Recorded, Reviewed, Cancelled, Closed, etc.)
    @Column(name = "status", nullable = false, length = 32)
    private String status = "RECORDED";

    // @Version
    // private Long version;

    @PrePersist
    public void prePersist() {
        this.createdTime = OffsetDateTime.now();
    }

    // Convenience helper: get infraction type (major/minor) via category -> type
    @Transient
    public String getInfractionTypeName() {
        return (category != null && category.getType() != null) ? category.getType().getTypeName() : null;
    }
}