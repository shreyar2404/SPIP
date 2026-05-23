package com.spip.controller;

import com.spip.dto.AnalyticsDto;
import com.spip.dto.ApiResponse;
import com.spip.entity.LegalDetails;
import com.spip.service.LegalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Legal Controller
 * Base URL: /api/legal
 */
@RestController
@RequestMapping("/legal")
@RequiredArgsConstructor
public class LegalController {

    private final LegalService legalService;

    /** POST /api/legal - Create or update legal details */
    @PostMapping
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<LegalDetails>> createOrUpdate(
            @RequestBody AnalyticsDto.LegalDetailsRequest request) {
        LegalDetails legal = legalService.createOrUpdateLegalDetails(request);
        return ResponseEntity.ok(ApiResponse.success(legal, "Legal details saved. Risk score: " + legal.getRiskScore()));
    }

    /** GET /api/legal/project/{projectId} - Get legal details for a project */
    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<LegalDetails>> getByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(
                legalService.getLegalDetailsByProject(projectId), "Legal details fetched"));
    }

    /** POST /api/legal/{id}/document - Upload legal document */
    @PostMapping("/{id}/document")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<LegalDetails>> uploadDocument(
            @PathVariable Long id,
            @RequestParam String docType,
            @RequestParam("file") MultipartFile file) throws IOException {
        LegalDetails legal = legalService.uploadDocument(id, docType, file);
        return ResponseEntity.ok(ApiResponse.success(legal, docType + " uploaded. New risk score: " + legal.getRiskScore()));
    }
}
