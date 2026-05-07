package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;

@Entity
@Table(name = "trainee_audit_log")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TraineeAuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long auditId;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "trainee_id")
    private Trainee trainee;

    @Column(nullable = false)
    private String action; // CREATE, UPDATE, DELETE

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "updated_by")
    private User updatedBy;

    private OffsetDateTime updatedTime;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private String oldData; // JSON STRING

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private String newData; // JSON STRING

    @Column(name = "ip_address")
    private String ipAddress;

    @PrePersist
    public void onCreate() {
        updatedTime = OffsetDateTime.now();
    }
}