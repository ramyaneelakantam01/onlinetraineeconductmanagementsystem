package com.otcomsbackend.entity;

import java.time.OffsetDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long roleId;

    @Column(nullable = false, unique = true)
    private String roleName;

    // private String description;

    private OffsetDateTime createdTime;

    @PrePersist
    @PreUpdate
    private void normalize() {
        if (roleName != null) {
            roleName = roleName.toUpperCase().trim();
        }

        if (createdTime == null) {
            createdTime = OffsetDateTime.now();
        }
    }
}