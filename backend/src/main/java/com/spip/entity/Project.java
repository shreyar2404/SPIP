package com.spip.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Project entity
 * CHANGES: Added surveyNo, area, builderContactName, builderContactPhone,
 *          builderOfficeAddress, imagePaths fields.
 */
@Entity
@Table(name = "projects")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "builder_id", nullable = false)
    private BuilderEntity builder;

    @Column(name = "project_name", nullable = false)
    private String projectName;

    /** NEW: Survey number / plot number of the land */
    @Column(name = "survey_no")
    private String surveyNo;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String location;

    /** NEW: Area / locality name within the city */
    @Column(name = "area")
    private String area;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String pincode;

    @Column(name = "total_area_sqft")
    private BigDecimal totalAreaSqft;

    @Column(name = "total_plots")
    private Integer totalPlots;

    @Column(name = "available_plots")
    private Integer availablePlots;

    @Column(name = "price_per_sqft")
    private BigDecimal pricePerSqft;

    @Column(name = "rera_number")
    private String reraNumber;

    @Column(name = "layout_image_path")
    private String layoutImagePath;

    @Column(name = "brochure_path")
    private String brochurePath;

    /** NEW: Comma-separated paths for uploaded plot/project photos */
    @Column(name = "image_paths", columnDefinition = "TEXT")
    private String imagePaths;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    /** NEW: Builder/developer display name (can override company name) */
    @Column(name = "builder_contact_name")
    private String builderContactName;

    /** NEW: Builder/developer phone number */
    @Column(name = "builder_contact_phone")
    private String builderContactPhone;

    /** NEW: Builder office address for this project */
    @Column(name = "builder_office_address", columnDefinition = "TEXT")
    private String builderOfficeAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ProjectStatus status = ProjectStatus.ACTIVE;

    @Column(name = "launch_date")
    private LocalDateTime launchDate;

    @Column(name = "completion_date")
    private LocalDateTime completionDate;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Plot> plots;

    @OneToOne(mappedBy = "project", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private LegalDetails legalDetails;

    public enum ProjectStatus {
        DRAFT, ACTIVE, SOLD_OUT, COMPLETED, CANCELLED
    }
}