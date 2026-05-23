package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.dto.PlotDto;
import com.spip.entity.Project;
import com.spip.service.LayoutProcessingService;
import com.spip.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Project Controller
 * CHANGES: Added POST /api/projects/{id}/images endpoint for plot image upload
 */
@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService            projectService;
    private final LayoutProcessingService   layoutProcessingService;

    /** GET /api/projects - List all active projects (public) */
    @GetMapping
    public ResponseEntity<ApiResponse<List<PlotDto.ProjectResponse>>> getAll(
            @RequestParam(required = false) String city) {
        List<Project> projects = city != null
                ? projectService.getProjectsByCity(city)
                : projectService.getAllActiveProjects();
        List<PlotDto.ProjectResponse> responses = projects.stream()
                .map(projectService::mapToProjectResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(responses, "Projects fetched"));
    }

    /** GET /api/projects/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PlotDto.ProjectResponse>> getById(@PathVariable Long id) {
        Project project = projectService.getProjectById(id);
        return ResponseEntity.ok(ApiResponse.success(
                projectService.mapToProjectResponse(project), "Project fetched"));
    }

    /** POST /api/projects - Create new project (builder/admin only) */
    @PostMapping
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<PlotDto.ProjectResponse>> create(
            @Valid @RequestBody PlotDto.ProjectCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Project project = projectService.createProject(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(projectService.mapToProjectResponse(project), "Project created"));
    }

    /** PUT /api/projects/{id} */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<PlotDto.ProjectResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody PlotDto.ProjectCreateRequest request) {
        Project project = projectService.updateProject(id, request);
        return ResponseEntity.ok(ApiResponse.success(
                projectService.mapToProjectResponse(project), "Project updated"));
    }

    /** POST /api/projects/{id}/layout - Upload layout + auto-generate plots */
    @PostMapping("/{id}/layout")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<String>> uploadLayout(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "20") int plotCount) throws IOException {
        layoutProcessingService.processLayout(id, file, plotCount);
        return ResponseEntity.ok(ApiResponse.success(plotCount + " plots auto-generated from layout"));
    }

    /** POST /api/projects/{id}/brochure - Upload brochure */
    @PostMapping("/{id}/brochure")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<String>> uploadBrochure(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        projectService.uploadBrochure(id, file);
        return ResponseEntity.ok(ApiResponse.success("Brochure uploaded"));
    }

    /**
     * NEW: POST /api/projects/{id}/images - Upload multiple plot/project images
     */
    @PostMapping("/{id}/images")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<String>> uploadImages(
            @PathVariable Long id,
            @RequestParam("images") List<MultipartFile> images) throws IOException {
        projectService.uploadProjectImages(id, images);
        return ResponseEntity.ok(ApiResponse.success(images.size() + " image(s) uploaded"));
    }

    /** GET /api/projects/my - Builder's own projects */
    @GetMapping("/my")
    @PreAuthorize("hasRole('BUILDER')")
    public ResponseEntity<ApiResponse<List<PlotDto.ProjectResponse>>> getMyProjects(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<Project> projects = projectService.getProjectsByBuilder(userDetails.getUsername());
        List<PlotDto.ProjectResponse> responses = projects.stream()
                .map(projectService::mapToProjectResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(responses, "Your projects fetched"));
    }
}