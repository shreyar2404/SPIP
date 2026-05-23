package com.spip.service;

import com.spip.entity.Plot;
import com.spip.entity.Project;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Layout Processing Service
 *
 * Processes uploaded layout files (image/PDF) to extract plot information.
 *
 * NOTE: This uses structured mock logic.
 * In production, integrate OpenCV (via JavaCV or Python microservice) to:
 *  - Detect rectangular contours (plot boundaries)
 *  - OCR plot numbers from the image
 *  - Calculate real dimensions from scale
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LayoutProcessingService {

    private final ProjectRepository projectRepository;
    private final PlotService plotService;

    @Value("${file.upload.dir}")
    private String uploadDir;

    /**
     * Upload layout and auto-generate plots
     *
     * @param projectId  Project to associate plots with
     * @param layoutFile Layout image or PDF file
     * @param plotCount  Number of plots to generate (from UI or file metadata)
     * @return List of auto-generated Plot entities
     */
    @Transactional
    public List<Plot> processLayout(Long projectId, MultipartFile layoutFile,
                                    int plotCount) throws IOException {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));

        // Save the uploaded layout file
        String filename = UUID.randomUUID() + "_" + layoutFile.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, "layouts");
        Files.createDirectories(uploadPath);
        Files.copy(layoutFile.getInputStream(), uploadPath.resolve(filename));
        project.setLayoutImagePath("layouts/" + filename);
        projectRepository.save(project);

        log.info("Layout file saved: {}. Processing {} plots for project: {}",
                filename, plotCount, project.getProjectName());

        // === MOCK PLOT EXTRACTION (OpenCV would replace this) ===
        List<Plot> extractedPlots = extractPlotsFromLayout(project, plotCount);

        // Bulk save plots
        List<Plot> savedPlots = plotService.bulkAddPlots(projectId, extractedPlots);
        log.info("Auto-generated {} plots for project {}", savedPlots.size(), project.getProjectName());

        return savedPlots;
    }

    /**
     * Mock plot extraction logic.
     *
     * Simulates what OpenCV would do:
     * - Detect plot boundaries as rectangles
     * - Assign plot numbers sequentially
     * - Vary dimensions slightly for realistic data
     * - Assign facing directions in a grid pattern
     */
    private List<Plot> extractPlotsFromLayout(Project project, int plotCount) {
        List<Plot> plots = new ArrayList<>();
        BigDecimal basePrice = project.getPricePerSqft() != null
                ? project.getPricePerSqft()
                : BigDecimal.valueOf(3000);

        Plot.FacingDirection[] directions = Plot.FacingDirection.values();

        for (int i = 1; i <= plotCount; i++) {
            // Simulate varying plot dimensions
            double length = 30 + (i % 5) * 5;  // 30-50 ft
            double breadth = 40 + (i % 3) * 5; // 40-50 ft
            double area = length * breadth;

            // Slight price variation per plot (corner plots 5% premium)
            boolean isCorner = (i % 10 == 0) || (i % 7 == 0);
            boolean isRoadFacing = (i % 5 == 0);
            BigDecimal plotPrice = basePrice;
            if (isCorner) plotPrice = basePrice.multiply(BigDecimal.valueOf(1.05));
            if (isRoadFacing) plotPrice = plotPrice.multiply(BigDecimal.valueOf(1.03));

            Plot.FacingDirection facing = directions[i % directions.length];

            Plot plot = new Plot();
            plot.setPlotNumber("P-" + String.format("%03d", i));
            plot.setAreaSqft(BigDecimal.valueOf(area));
            plot.setLengthFt(BigDecimal.valueOf(length));
            plot.setBreadthFt(BigDecimal.valueOf(breadth));
            plot.setFacingDirection(facing);
            plot.setPricePerSqft(plotPrice);
            plot.setTotalPrice(plotPrice.multiply(BigDecimal.valueOf(area)));
            plot.setCornerPlot(isCorner);
            plot.setRoadFacing(isRoadFacing);
            plot.setStatus(Plot.PlotStatus.AVAILABLE);

            // Mock grid coordinates (OpenCV would provide actual pixel → GPS mapping)
            plot.setXCoordinate((double) ((i - 1) % 10));
            plot.setYCoordinate((double) ((i - 1) / 10));

            plots.add(plot);
        }

        return plots;
    }
}
