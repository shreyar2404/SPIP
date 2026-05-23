package com.spip.service;

import com.spip.repository.PlotRepository;
import com.spip.dto.PlotDto;
import com.spip.entity.BuilderEntity;
import com.spip.entity.Project;
import com.spip.entity.User;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.BuilderRepository;
import com.spip.repository.PlotRepository;
import com.spip.repository.ProjectRepository;
import com.spip.repository.UserRepository;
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
import java.util.List;
import java.util.UUID;

/**
 * Project Service - CRUD and file management for projects
 * CHANGES:
 *  - createProject / updateProject now map surveyNo, area, totalPlots,
 *    builderName, builderContact, builderOfficeAddress from request
 *  - Added uploadProjectImages() for multiple plot/project photos
 *  - mapToProjectResponse: FIX — now includes imagePaths so frontend receives uploaded image paths
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final PlotRepository    plotRepository;
    private final BuilderService    builderService;
    private final BuilderRepository builderRepository;
    private final UserRepository    userRepository;
    private final ModelMapper       modelMapper;

    @Value("${file.upload.dir}")
    private String uploadDir;

    /**
     * Auto-create builder profile if a BUILDER user doesn't have one yet.
     */
    private BuilderEntity getOrCreateBuilderProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        if (user.getRole() != User.Role.BUILDER && user.getRole() != User.Role.ADMIN) {
            throw new BusinessException("Only BUILDER or ADMIN users can create projects");
        }

        return builderRepository.findByUser(user).orElseGet(() -> {
            log.info("Auto-creating builder profile for new builder: {}", email);
            BuilderEntity b = BuilderEntity.builder()
                    .user(user)
                    .companyName(user.getFirstName() + " " + user.getLastName() + " Developers")
                    .city("India")
                    .state("India")
                    .yearsOfExperience(0)
                    .kycStatus(BuilderEntity.KycStatus.PENDING)
                    .isVerified(false)
                    .build();
            return builderRepository.save(b);
        });
    }

    @Transactional
    public Project createProject(String builderEmail, PlotDto.ProjectCreateRequest request) {
        BuilderEntity builder = getOrCreateBuilderProfile(builderEmail);

        Project project = Project.builder()
                .builder(builder)
                .projectName(request.getProjectName())
                .surveyNo(request.getSurveyNo())
                .description(request.getDescription())
                .location(request.getLocation())
                .area(request.getArea())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .totalAreaSqft(request.getTotalAreaSqft())
                .totalPlots(request.getTotalPlots() != null ? request.getTotalPlots() : 0)
                .availablePlots(request.getTotalPlots() != null ? request.getTotalPlots() : 0)
                .pricePerSqft(request.getPricePerSqft())
                .reraNumber(request.getReraNumber())
                .amenities(request.getAmenities())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .builderContactName(request.getBuilderName())
                .builderContactPhone(request.getBuilderContact())
                .builderOfficeAddress(request.getBuilderOfficeAddress())
                .status(Project.ProjectStatus.ACTIVE)
                .build();

        return projectRepository.save(project);
    }

    @Transactional
    public Project updateProject(Long projectId, PlotDto.ProjectCreateRequest request) {
        Project project = getProjectById(projectId);
        project.setProjectName(request.getProjectName());
        if (request.getSurveyNo() != null)             project.setSurveyNo(request.getSurveyNo());
        if (request.getDescription() != null)          project.setDescription(request.getDescription());
        if (request.getLocation() != null)             project.setLocation(request.getLocation());
        if (request.getArea() != null)                 project.setArea(request.getArea());
        if (request.getCity() != null)                 project.setCity(request.getCity());
        if (request.getState() != null)                project.setState(request.getState());
        if (request.getPincode() != null)              project.setPincode(request.getPincode());
        if (request.getPricePerSqft() != null)         project.setPricePerSqft(request.getPricePerSqft());
        if (request.getTotalPlots() != null)           project.setTotalPlots(request.getTotalPlots());
        if (request.getReraNumber() != null)           project.setReraNumber(request.getReraNumber());
        if (request.getAmenities() != null)            project.setAmenities(request.getAmenities());
        if (request.getLatitude() != null)             project.setLatitude(request.getLatitude());
        if (request.getLongitude() != null)            project.setLongitude(request.getLongitude());
        if (request.getBuilderName() != null)          project.setBuilderContactName(request.getBuilderName());
        if (request.getBuilderContact() != null)       project.setBuilderContactPhone(request.getBuilderContact());
        if (request.getBuilderOfficeAddress() != null) project.setBuilderOfficeAddress(request.getBuilderOfficeAddress());
        return projectRepository.save(project);
    }

    @Transactional
    public Project uploadLayoutImage(Long projectId, MultipartFile file) throws IOException {
        Project project = getProjectById(projectId);
        String filename = UUID.randomUUID() + "_layout_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, "layouts");
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(filename));
        project.setLayoutImagePath("layouts/" + filename);
        return projectRepository.save(project);
    }

    @Transactional
    public Project uploadBrochure(Long projectId, MultipartFile file) throws IOException {
        Project project = getProjectById(projectId);
        String filename = UUID.randomUUID() + "_brochure_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, "brochures");
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(filename));
        project.setBrochurePath("brochures/" + filename);
        return projectRepository.save(project);
    }

    /**
     * Upload multiple plot/project images.
     * Saves each file and appends paths to project.imagePaths (comma-separated).
     */
    @Transactional
    public Project uploadProjectImages(Long projectId, List<MultipartFile> images) throws IOException {
        Project project = getProjectById(projectId);
        Path uploadPath = Paths.get(uploadDir, "project-images", String.valueOf(projectId));
        Files.createDirectories(uploadPath);

        StringBuilder sb = new StringBuilder(
                project.getImagePaths() != null ? project.getImagePaths() : "");

        for (MultipartFile img : images) {
            if (img.isEmpty()) continue;
            String filename = UUID.randomUUID() + "_" + img.getOriginalFilename();
            Files.copy(img.getInputStream(), uploadPath.resolve(filename));
            if (sb.length() > 0) sb.append(',');
            sb.append("project-images/").append(projectId).append('/').append(filename);
        }
        project.setImagePaths(sb.toString());
        return projectRepository.save(project);
    }

    @Transactional(readOnly = true)
    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", id));
    }

    @Transactional(readOnly = true)
    public List<Project> getAllActiveProjects() {
        return projectRepository.findActiveProjects();
    }

    @Transactional(readOnly = true)
    public List<Project> getProjectsByBuilder(String builderEmail) {
        BuilderEntity builder = builderService.getBuilderByEmail(builderEmail);
        return projectRepository.findByBuilderId(builder.getId());
    }

    @Transactional(readOnly = true)
    public List<Project> getProjectsByCity(String city) {
        return projectRepository.findActiveProjectsByCity(city);
    }

    @Transactional
    public void updateProjectPlotCount(Long projectId) {
        Project project = getProjectById(projectId);
        long available = plotRepository.countAvailablePlotsByProject(projectId);
        long total     = plotRepository.countByProjectId(projectId);
        project.setAvailablePlots((int) available);
        project.setTotalPlots((int) total);
        projectRepository.save(project);
    }

    public PlotDto.ProjectResponse mapToProjectResponse(Project project) {
        PlotDto.ProjectResponse response = new PlotDto.ProjectResponse();
        response.setId(project.getId());
        response.setProjectName(project.getProjectName());
        response.setSurveyNo(project.getSurveyNo());
        response.setDescription(project.getDescription());
        response.setLocation(project.getLocation());
        response.setArea(project.getArea());
        response.setCity(project.getCity());
        response.setState(project.getState());
        response.setPincode(project.getPincode());
        response.setTotalAreaSqft(project.getTotalAreaSqft());
        response.setTotalPlots(project.getTotalPlots());
        response.setAvailablePlots(project.getAvailablePlots());
        response.setPricePerSqft(project.getPricePerSqft());
        response.setReraNumber(project.getReraNumber());
        response.setAmenities(project.getAmenities());
        response.setStatus(project.getStatus());
        response.setLatitude(project.getLatitude());
        response.setLongitude(project.getLongitude());
        response.setLayoutImagePath(project.getLayoutImagePath());
        // FIX: imagePaths was never set here — builder-uploaded images were lost in the response
        response.setImagePaths(project.getImagePaths());
        response.setCreatedAt(project.getCreatedAt());
        response.setBuilderContact(project.getBuilderContactPhone());
        response.setBuilderOfficeAddress(project.getBuilderOfficeAddress());

        if (project.getBuilder() != null) {
            response.setBuilderId(project.getBuilder().getId());
            String bName = project.getBuilderContactName() != null
                    ? project.getBuilderContactName()
                    : project.getBuilder().getCompanyName();
            response.setBuilderName(bName);
        }
        return response;
    }
}