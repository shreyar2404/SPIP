package com.spip.service;

import com.spip.dto.AnalyticsDto;
import com.spip.entity.LegalDetails;
import com.spip.entity.Project;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.LegalDetailsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

/**
 * Legal Service - manages compliance documents and risk scoring
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LegalService {

    private final LegalDetailsRepository legalDetailsRepository;
    private final ProjectService projectService;
    private final ModelMapper modelMapper;

    @Value("${file.upload.dir}")
    private String uploadDir;

    @Transactional
    public LegalDetails createOrUpdateLegalDetails(AnalyticsDto.LegalDetailsRequest request) {
        Project project = projectService.getProjectById(request.getProjectId());

        LegalDetails legal = legalDetailsRepository.findByProjectId(request.getProjectId())
                .orElse(LegalDetails.builder().project(project).build());

        legal.setKathaType(request.getKathaType());
        legal.setReraStatus(request.getReraStatus());
        legal.setDcConversionStatus(request.getDcConversionStatus());
        legal.setDcConversionNumber(request.getDcConversionNumber());
        legal.setIsLitigationFree(request.getIsLitigationFree());
        legal.setIsBankApproved(request.getIsBankApproved());

        // Calculate risk score
        int riskScore = calculateRiskScore(legal);
        legal.setRiskScore(riskScore);
        legal.setRiskCategory(getRiskCategory(riskScore));
        legal.setLegalSummary(generateLegalSummary(legal));

        return legalDetailsRepository.save(legal);
    }

    @Transactional
    public LegalDetails uploadDocument(Long legalId, String docType, MultipartFile file) throws IOException {
        LegalDetails legal = legalDetailsRepository.findById(legalId)
                .orElseThrow(() -> new ResourceNotFoundException("Legal details", legalId));

        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, "legal");
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(filename));
        String filePath = "legal/" + filename;

        switch (docType.toUpperCase()) {
            case "TITLE_DEED"              -> legal.setTitleDeedPath(filePath);
            case "ENCUMBRANCE"             -> legal.setEncumbranceCertificatePath(filePath);
            case "TAX_RECEIPT"             -> legal.setTaxPaidReceiptPath(filePath);
            case "NOC"                     -> legal.setNoObjectionCertificatePath(filePath);
            default -> throw new BusinessException("Unknown document type: " + docType);
        }

        // Recalculate risk after document upload
        int riskScore = calculateRiskScore(legal);
        legal.setRiskScore(riskScore);
        legal.setRiskCategory(getRiskCategory(riskScore));
        legal.setLegalSummary(generateLegalSummary(legal));

        return legalDetailsRepository.save(legal);
    }

    @Transactional(readOnly = true)
    public LegalDetails getLegalDetailsByProject(Long projectId) {
        return legalDetailsRepository.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Legal details not found for project: " + projectId));
    }

    /**
     * Risk scoring algorithm (0-100, higher = safer)
     */
    private int calculateRiskScore(LegalDetails legal) {
        int score = 0;

        // RERA status (25 points)
        if ("APPROVED".equalsIgnoreCase(legal.getReraStatus())) score += 25;
        else if ("APPLIED".equalsIgnoreCase(legal.getReraStatus())) score += 10;

        // Katha type (20 points)
        if (legal.getKathaType() == LegalDetails.KathaType.A_KATHA) score += 20;
        else if (legal.getKathaType() == LegalDetails.KathaType.PATTA) score += 15;
        else if (legal.getKathaType() != null) score += 8;

        // DC Conversion (15 points)
        if ("CONVERTED".equalsIgnoreCase(legal.getDcConversionStatus())) score += 15;
        else if ("APPLIED".equalsIgnoreCase(legal.getDcConversionStatus())) score += 7;

        // Litigation free (15 points)
        if (Boolean.TRUE.equals(legal.getIsLitigationFree())) score += 15;

        // Bank approved (10 points)
        if (Boolean.TRUE.equals(legal.getIsBankApproved())) score += 10;

        // Documents uploaded (5 pts each, max 15)
        if (legal.getTitleDeedPath() != null) score += 5;
        if (legal.getEncumbranceCertificatePath() != null) score += 5;
        if (legal.getTaxPaidReceiptPath() != null) score += 5;

        return Math.min(score, 100);
    }

    private String getRiskCategory(int score) {
        if (score >= 80) return "LOW_RISK";
        if (score >= 60) return "MEDIUM_RISK";
        if (score >= 40) return "HIGH_RISK";
        return "VERY_HIGH_RISK";
    }

    private String generateLegalSummary(LegalDetails legal) {
        StringBuilder sb = new StringBuilder("Legal Summary: ");
        sb.append("RERA Status: ").append(legal.getReraStatus()).append(". ");
        if (legal.getKathaType() != null)
            sb.append("Katha: ").append(legal.getKathaType()).append(". ");
        sb.append("DC Conversion: ").append(legal.getDcConversionStatus()).append(". ");
        sb.append("Litigation Free: ").append(Boolean.TRUE.equals(legal.getIsLitigationFree()) ? "Yes" : "No").append(". ");
        sb.append("Bank Approved: ").append(Boolean.TRUE.equals(legal.getIsBankApproved()) ? "Yes" : "No").append(". ");
        sb.append("Risk Score: ").append(legal.getRiskScore()).append("/100 (").append(legal.getRiskCategory()).append(").");
        return sb.toString();
    }
}
