package com.spip.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * BuilderEntity - represents real estate builders/developers
 * Renamed from Builder to avoid conflict with Lombok's @Builder annotation
 */
@Entity
@Table(name = "builders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@lombok.Builder
public class BuilderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "registration_number", unique = true)
    private String registrationNumber;

    @Column(name = "gstin", unique = true)
    private String gstin;

    @Column(name = "pan_number", unique = true)
    private String panNumber;

    @Column(name = "rera_id", unique = true)
    private String reraId;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "city")
    private String city;

    @Column(name = "state")
    private String state;

    @Column(name = "pincode")
    private String pincode;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    @Column(name = "total_projects_completed")
    private Integer totalProjectsCompleted;

    @Column(name = "kyc_document_path")
    private String kycDocumentPath;

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status", nullable = false)
    @lombok.Builder.Default
    private KycStatus kycStatus = KycStatus.PENDING;

    @Column(name = "rating")
    @lombok.Builder.Default
    private Double rating = 0.0;

    @Column(name = "is_verified")
    @lombok.Builder.Default
    private Boolean isVerified = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "builder", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Project> projects;

    public enum KycStatus {
        PENDING, UNDER_REVIEW, APPROVED, REJECTED
    }
}
