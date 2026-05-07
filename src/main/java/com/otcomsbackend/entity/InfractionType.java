package com.otcomsbackend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "infraction_types", uniqueConstraints = @UniqueConstraint(columnNames = "type_name"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(onlyExplicitlyIncluded = true)
public class InfractionType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "type_id")
    @ToString.Include
    private Long typeId;

    @Column(name = "type_name", nullable = false, length = 100, unique = true)
    @NotBlank
    @ToString.Include
    private String typeName;

    // @Column(name = "description", columnDefinition = "text")
    // private String description;

    // // Optional: version for optimistic locking
    // @Version
    // private Long version;
}