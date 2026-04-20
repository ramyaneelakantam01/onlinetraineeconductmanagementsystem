package com.otcomsbackend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "infraction_categories", indexes = {
        @Index(name = "idx_infraction_category_name", columnList = "category_name")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(onlyExplicitlyIncluded = true)
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class InfractionCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    @ToString.Include
    private Long categoryId;

    @Column(name = "category_name", nullable = false, length = 150)
    @NotBlank
    @Size(max = 150)
    @ToString.Include
    private String categoryName;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    // createdAt semantics consistent with other entities (createdTime in your User)
    @Column(name = "created_time", nullable = false, updatable = false)
    private OffsetDateTime createdTime;

    // Relationship -> InfractionType
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "type_id", nullable = false, foreignKey = @ForeignKey(name = "fk_category_type"))
    private InfractionType type;

    // @Version
    // private Long version;

    @PrePersist
    public void onCreate() {
        this.createdTime = OffsetDateTime.now();
    }
}