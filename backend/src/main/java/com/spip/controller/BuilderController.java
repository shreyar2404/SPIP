package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.entity.BuilderEntity;
import com.spip.service.BuilderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/**
 * Builder Controller
 * Base URL: /api/builder
 */
@RestController
@RequestMapping("/builder")
@RequiredArgsConstructor
public class BuilderController {

    private final BuilderService builderService;

    /** POST /api/builder/register - Register builder profile */
    @PostMapping("/register")
    @PreAuthorize("hasRole('BUILDER')")
    public ResponseEntity<ApiResponse<BuilderEntity>> registerBuilder(
            @RequestBody BuilderEntity builder,
            @AuthenticationPrincipal UserDetails userDetails) {
        BuilderEntity saved = builderService.registerBuilder(userDetails.getUsername(), builder);
        return ResponseEntity.ok(ApiResponse.success(saved, "Builder profile created"));
    }

    /** GET /api/builder/profile - Get own profile */
    @GetMapping("/profile")
    @PreAuthorize("hasRole('BUILDER')")
    public ResponseEntity<ApiResponse<BuilderEntity>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        BuilderEntity builder = builderService.getBuilderByEmail(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(builder, "Builder profile fetched"));
    }

    /** POST /api/builder/{id}/kyc - Upload KYC document */
    @PostMapping("/{id}/kyc")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<BuilderEntity>> uploadKyc(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        BuilderEntity builder = builderService.uploadKycDocument(id, file);
        return ResponseEntity.ok(ApiResponse.success(builder, "KYC document uploaded"));
    }

    /** PUT /api/builder/{id}/kyc-status - Admin updates KYC status */
    @PutMapping("/{id}/kyc-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BuilderEntity>> updateKycStatus(
            @PathVariable Long id,
            @RequestParam BuilderEntity.KycStatus status) {
        BuilderEntity builder = builderService.updateKycStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(builder, "KYC status updated to " + status));
    }

    /** GET /api/builder/all - Admin: get all builders */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BuilderEntity>>> getAllBuilders() {
        return ResponseEntity.ok(ApiResponse.success(builderService.getAllBuilders(), "Builders fetched"));
    }
}
