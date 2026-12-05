package com.petcare.adoptionservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Table(name = "adoption_requests")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdoptionRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long petId;

    @Column(nullable = false)
    private Long adopterId;

    @Column(nullable = false)
    private Long shelterId;

    @Column(length = 1000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private AdoptionStatus status = AdoptionStatus.PENDING;

    @Column(length = 1000)
    private String reviewNote;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime requestDate;

    /** Optional key supplied by clients to safely retry a create request. */
    @Column(name = "idempotency_key", unique = true, length = 100)
    private String idempotencyKey;

    private LocalDateTime decisionDate;

    @PrePersist
    protected void onCreate() {
        this.requestDate = LocalDateTime.now();
    }
}
