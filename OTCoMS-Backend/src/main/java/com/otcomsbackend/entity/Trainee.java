package com.otcomsbackend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "trainees")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Trainee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long traineeId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id")
    private Batch batch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_proctor", nullable = false)
    private User courseProctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "class_proctor", nullable = false)
    private User classProctor;

    @Column(nullable = false)
    private String status = "Active";

    private OffsetDateTime createdTime;
    // private OffsetDateTime updatedTime;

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