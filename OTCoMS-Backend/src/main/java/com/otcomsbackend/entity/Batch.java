package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "batches")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Batch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long batchId;

    @Column(nullable = false)
    private String batchName;

    private String course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_proctor")
    private User courseProctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "class_proctor")
    private User classProctor;

    private LocalDate startDate;
    private LocalDate endDate;

    private java.time.OffsetDateTime createdTime;
    // private java.time.OffsetDateTime updatedTime;

    @PrePersist
    public void onCreate() {
        createdTime = OffsetDateTime.now();
        // updatedTime = createdTime;
    }

    // @PreUpdate
    // public void onUpdate() {
    // updatedTime = OffsetDateTime.now();
    // }
}