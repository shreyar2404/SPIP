package com.spip.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * LegalDetails entity - stores legal and compliance info per project
 * Includes RERA, DC conversion, Katha, and risk scoring
 */
@Entity
@Table(name = "legal_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LegalDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Enumerated(EnumType.STRING)
    @Column(name = "katha_type")
    private KathaType kathaType;

    @Column(name = "rera_status")
    private String reraStatus;

    @Column(name = "rera_expiry_date")
    private LocalDateTime reraExpiryDate;

    @Column(name = "dc_conversion_status")
    private String dcConversionStatus;

    @Column(name = "dc_conversion_number")
    private String dcConversionNumber;

    @Column(name = "title_deed_path")
    private String titleDeedPath;

    @Column(name = "encumbrance_certificate_path")
    private String encumbranceCertificatePath;

    @Column(name = "tax_paid_receipt_path")
    private String taxPaidReceiptPath;

    @Column(name = "no_objection_certificate_path")
    private String noObjectionCertificatePath;

    // Risk Score: 0-100 (100 = lowest risk, safest investment)
    @Column(name = "risk_score")
    private Integer riskScore;

    @Column(name = "risk_category")
    private String riskCategory;

    @Column(name = "legal_summary", columnDefinition = "TEXT")
    private String legalSummary;

    @Column(name = "is_litigation_free")
    @Builder.Default
    private Boolean isLitigationFree = false;

    @Column(name = "is_bank_approved")
    @Builder.Default
    private Boolean isBankApproved = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum KathaType {
        A_KATHA, B_KATHA, GRAM_THANA, REVENUE, PATTA
    }
}
