package com.spip.service;

import com.spip.dto.PlotDto;
import com.spip.entity.Plot;
import com.spip.entity.Project;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.PlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Plot Service - marketplace, filtering, comparison, and pricing
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlotService {

    private final PlotRepository plotRepository;
    private final ProjectService projectService;
    private final ModelMapper modelMapper;

    /**
     * Add a new plot to a project
     */
    @Transactional
    public Plot addPlot(Long projectId, Plot plotData) {
        Project project = projectService.getProjectById(projectId);
        plotData.setProject(project);

        BigDecimal totalPrice = plotData.getPricePerSqft().multiply(plotData.getAreaSqft());
        plotData.setTotalPrice(totalPrice);
        plotData.setStatus(Plot.PlotStatus.AVAILABLE);

        Plot saved = plotRepository.save(plotData);
        projectService.updateProjectPlotCount(projectId);
        return saved;
    }

    /**
     * Bulk add plots (auto-generate from layout count)
     */
    @Transactional
    public List<Plot> bulkAddPlots(Long projectId, List<Plot> plots) {
        Project project = projectService.getProjectById(projectId);
        List<Plot> saved = new ArrayList<>();

        for (Plot plot : plots) {
            plot.setProject(project);
            plot.setTotalPrice(plot.getPricePerSqft().multiply(plot.getAreaSqft()));
            plot.setStatus(Plot.PlotStatus.AVAILABLE);
            saved.add(plotRepository.save(plot));
        }

        projectService.updateProjectPlotCount(projectId);
        return saved;
    }

    /**
     * Filter plots based on criteria
     */
    @Transactional(readOnly = true)
    public List<PlotDto.PlotResponse> filterPlots(PlotDto.PlotFilterRequest filter) {
        List<Plot> plots = plotRepository.findWithFilters(
                filter.getStatus() != null ? filter.getStatus() : Plot.PlotStatus.AVAILABLE,
                filter.getMinPrice(),
                filter.getMaxPrice(),
                filter.getMinArea(),
                filter.getMaxArea(),
                filter.getFacingDirection(),
                filter.getCity(),
                filter.getProjectId()
        );

        if (filter.getSortBy() != null) {
            plots = applySorting(plots, filter.getSortBy(), filter.getSortOrder());
        }

        int page = filter.getPage() != null ? filter.getPage() : 0;
        int size = filter.getSize() != null ? filter.getSize() : 20;
        int start = page * size;
        int end = Math.min(start + size, plots.size());

        if (start >= plots.size()) return List.of();

        return plots.subList(start, end).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Compare multiple plots side by side
     */
    @Transactional(readOnly = true)
    public PlotDto.PlotComparisonResponse comparePlots(List<Long> plotIds) {
        if (plotIds.size() < 2 || plotIds.size() > 5) {
            throw new BusinessException("Please select 2 to 5 plots for comparison");
        }

        List<Plot> plots = plotIds.stream()
                .map(this::getPlotById)
                .collect(Collectors.toList());

        List<PlotDto.PlotResponse> responses = plots.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        PlotDto.PlotResponse bestValue = responses.stream()
                .min(Comparator.comparing(PlotDto.PlotResponse::getPricePerSqft))
                .orElse(responses.get(0));

        String summary = buildComparisonSummary(plots);

        PlotDto.PlotComparisonResponse result = new PlotDto.PlotComparisonResponse();
        result.setPlots(responses);
        result.setBestValuePlot(bestValue);
        result.setComparisonSummary(summary);
        return result;
    }

    /**
     * Update plot price dynamically
     */
    @Transactional
    public Plot updatePrice(Long plotId, BigDecimal newPricePerSqft) {
        Plot plot = getPlotById(plotId);
        plot.setPricePerSqft(newPricePerSqft);
        plot.setTotalPrice(newPricePerSqft.multiply(plot.getAreaSqft()));
        return plotRepository.save(plot);
    }

    /**
     * Block a plot (called from BookingService)
     */
    @Transactional
    public synchronized Plot blockPlot(Long plotId, Long userId, int minutes) {
        Plot plot = getPlotById(plotId);

        if (plot.getStatus() != Plot.PlotStatus.AVAILABLE) {
            throw new BusinessException("Plot is not available for booking. Current status: " + plot.getStatus());
        }

        plot.setStatus(Plot.PlotStatus.BLOCKED);
        plot.setBlockedByUserId(userId);
        plot.setBlockedUntil(LocalDateTime.now().plusMinutes(minutes));
        return plotRepository.save(plot);
    }

    /**
     * Mark plot as SOLD
     */
    @Transactional
    public Plot markAsSold(Long plotId) {
        Plot plot = getPlotById(plotId);
        plot.setStatus(Plot.PlotStatus.SOLD);
        plot.setBlockedByUserId(null);
        plot.setBlockedUntil(null);
        Plot saved = plotRepository.save(plot);
        projectService.updateProjectPlotCount(plot.getProject().getId());
        return saved;
    }

    /**
     * Release blocked plot back to AVAILABLE
     */
    @Transactional
    public Plot releasePlot(Long plotId) {
        Plot plot = getPlotById(plotId);
        plot.setStatus(Plot.PlotStatus.AVAILABLE);
        plot.setBlockedByUserId(null);
        plot.setBlockedUntil(null);
        Plot saved = plotRepository.save(plot);
        projectService.updateProjectPlotCount(plot.getProject().getId());
        return saved;
    }

    /**
     * Scheduled: Auto-release expired blocks every minute
     */
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void autoReleaseExpiredBlocks() {
        List<Plot> expiredPlots = plotRepository.findExpiredBlockedPlots(LocalDateTime.now());
        if (!expiredPlots.isEmpty()) {
            log.info("Auto-releasing {} expired plot blocks", expiredPlots.size());
            expiredPlots.forEach(plot -> {
                plot.setStatus(Plot.PlotStatus.AVAILABLE);
                plot.setBlockedByUserId(null);
                plot.setBlockedUntil(null);
                plotRepository.save(plot);
            });
        }
    }

    @Transactional(readOnly = true)
    public Plot getPlotById(Long id) {
        return plotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plot", id));
    }

    @Transactional(readOnly = true)
    public List<PlotDto.PlotResponse> getPlotsByProject(Long projectId) {
        return plotRepository.findByProjectId(projectId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public PlotDto.PlotResponse mapToResponse(Plot plot) {
        PlotDto.PlotResponse response = new PlotDto.PlotResponse();
        response.setId(plot.getId());
        response.setPlotNumber(plot.getPlotNumber());
        response.setAreaSqft(plot.getAreaSqft());
        response.setLengthFt(plot.getLengthFt());
        response.setBreadthFt(plot.getBreadthFt());
        response.setFacingDirection(plot.getFacingDirection());
        response.setPricePerSqft(plot.getPricePerSqft());
        response.setTotalPrice(plot.getTotalPrice());
        response.setStatus(plot.getStatus());
        response.setPlotType(plot.getPlotType());
        response.setCornerPlot(plot.getCornerPlot());
        response.setRoadFacing(plot.getRoadFacing());
        response.setRoadWidthFt(plot.getRoadWidthFt());
        response.setCreatedAt(plot.getCreatedAt());

        if (plot.getProject() != null) {
            response.setProjectId(plot.getProject().getId());
            response.setProjectName(plot.getProject().getProjectName());
            response.setLocation(plot.getProject().getLocation());

            // FIX: Map builder/project details so they appear on the plot detail page
            // Entity fields are: builderContactName, builderContactPhone, builderOfficeAddress
            response.setBuilderName(plot.getProject().getBuilderContactName());
            response.setBuilderContact(plot.getProject().getBuilderContactPhone());
            response.setBuilderOfficeAddress(plot.getProject().getBuilderOfficeAddress());
            response.setReraNumber(plot.getProject().getReraNumber());
        }

        return response;
    }

    private List<Plot> applySorting(List<Plot> plots, String sortBy, String sortOrder) {
        Comparator<Plot> comparator = switch (sortBy.toLowerCase()) {
            case "price" -> Comparator.comparing(Plot::getTotalPrice);
            case "area" -> Comparator.comparing(Plot::getAreaSqft);
            case "price_per_sqft" -> Comparator.comparing(Plot::getPricePerSqft);
            default -> Comparator.comparing(Plot::getCreatedAt);
        };

        if ("DESC".equalsIgnoreCase(sortOrder)) {
            comparator = comparator.reversed();
        }

        return plots.stream().sorted(comparator).collect(Collectors.toList());
    }

    private String buildComparisonSummary(List<Plot> plots) {
        Plot cheapest = plots.stream()
                .min(Comparator.comparing(Plot::getTotalPrice)).orElse(plots.get(0));
        Plot largest = plots.stream()
                .max(Comparator.comparing(Plot::getAreaSqft)).orElse(plots.get(0));
        Plot bestValue = plots.stream()
                .min(Comparator.comparing(Plot::getPricePerSqft)).orElse(plots.get(0));

        return String.format(
                "Comparing %d plots. Cheapest: Plot %s (₹%.0f). Largest area: Plot %s (%.0f sqft). " +
                        "Best value per sqft: Plot %s (₹%.0f/sqft).",
                plots.size(),
                cheapest.getPlotNumber(), cheapest.getTotalPrice(),
                largest.getPlotNumber(), largest.getAreaSqft(),
                bestValue.getPlotNumber(), bestValue.getPricePerSqft()
        );
    }
}